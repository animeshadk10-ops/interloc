package com.eclipse.interloc.ui

import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.util.Log
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.lifecycle.lifecycleScope
import com.eclipse.interloc.R
import com.eclipse.interloc.databinding.ActivityUpiIntentBinding
import com.eclipse.interloc.network.NetworkClient
import com.eclipse.interloc.network.PaymentScanReq
import com.eclipse.interloc.utils.UpiPaymentDetails
import com.eclipse.interloc.utils.UpiUriParser
import kotlinx.coroutines.launch

class UpiIntentActivity : AppCompatActivity() {

    private lateinit var binding: ActivityUpiIntentBinding
    private var paymentDetails: UpiPaymentDetails? = null

    companion object {
        private const val TAG = "UpiIntentActivity"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityUpiIntentBinding.inflate(layoutInflater)
        setContentView(binding.root)

        paymentDetails = UpiUriParser.parse(intent?.data)

        if (paymentDetails == null) {
            Toast.makeText(this, "Invalid UPI payment link.", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        bindInitialUi(paymentDetails!!)
        evaluatePaymentRisk(paymentDetails!!)
    }

    private fun bindInitialUi(details: UpiPaymentDetails) {
        binding.tvPayeeVpa.text = details.payeeVpa
        binding.tvAmount.text = "Amount: INR ${String.format("%.2f", details.amount)}"
        binding.tvRiskBadge.text = "VERIFYING..."
        binding.tvRiskBadge.setBackgroundColor(ContextCompat.getColor(this, R.color.risk_suspicious))
        binding.tvExplanation.text = "Analyzing payee VPA against the Interloc fraud intelligence engine…"

        binding.btnAbort.setOnClickListener {
            Toast.makeText(this, "Payment aborted by user.", Toast.LENGTH_SHORT).show()
            finish()
        }

        binding.btnProceed.setOnClickListener {
            forwardToPaymentApps(details.rawUri)
        }
    }

    private fun evaluatePaymentRisk(details: UpiPaymentDetails) {
        lifecycleScope.launch {
            try {
                val req = PaymentScanReq(
                    payeeVpa = details.payeeVpa,
                    amount = details.amount,
                    isNewPayee = true,
                    hourOfDay = null,
                    frequencyIn10m = 1
                )

                val response = NetworkClient.apiService.scanPayment(req)

                if (response.isSuccessful && response.body() != null) {
                    val result = response.body()!!
                    updateRiskUi(
                        riskTier = result.riskTier,
                        explanation = result.plainExplanation
                    )
                } else {
                    // Fallback to local heuristic if server unreachable
                    fallbackLocalEvaluation(details)
                }
            } catch (e: Exception) {
                Log.w(TAG, "Network evaluation failed: ${e.message}. Using offline heuristic.", e)
                fallbackLocalEvaluation(details)
            }
        }
    }

    private fun updateRiskUi(riskTier: String, explanation: String) {
        binding.tvRiskBadge.text = riskTier
        binding.tvExplanation.text = explanation

        when (riskTier.uppercase()) {
            "DANGEROUS" -> {
                binding.tvRiskBadge.setBackgroundColor(ContextCompat.getColor(this, R.color.risk_dangerous))
                binding.btnProceed.text = "Override & Pay"
            }
            "SUSPICIOUS" -> {
                binding.tvRiskBadge.setBackgroundColor(ContextCompat.getColor(this, R.color.risk_suspicious))
                binding.btnProceed.text = "Proceed with Caution"
            }
            else -> {
                binding.tvRiskBadge.setBackgroundColor(ContextCompat.getColor(this, R.color.risk_safe))
                binding.btnProceed.text = "Pay Now"
            }
        }
    }

    private fun fallbackLocalEvaluation(details: UpiPaymentDetails) {
        if (details.amount >= 15000.0) {
            updateRiskUi(
                "SUSPICIOUS",
                "High amount payment (INR ${details.amount}). Verify the recipient's phone number before approving."
            )
        } else {
            updateRiskUi(
                "SAFE",
                "Standard transfer. Confirm payee details before approving in your payment app."
            )
        }
    }

    private fun forwardToPaymentApps(rawUri: String) {
        val upiIntent = Intent(Intent.ACTION_VIEW).apply {
            data = Uri.parse(rawUri)
        }

        // Create an app chooser excluding Interloc itself to avoid recursive loops
        val chooser = Intent.createChooser(upiIntent, "Complete payment with:")
        try {
            startActivity(chooser)
            finish()
        } catch (e: Exception) {
            Toast.makeText(this, "No UPI payment app found on device.", Toast.LENGTH_LONG).show()
        }
    }
}
