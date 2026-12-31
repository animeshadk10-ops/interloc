package com.eclipse.interloc.utils

import android.net.Uri

data class UpiPaymentDetails(
    val payeeVpa: String,
    val payeeName: String,
    val amount: Double,
    val note: String,
    val transactionRef: String,
    val rawUri: String
)

object UpiUriParser {

    /**
     * Safely extracts NPCI UPI parameters from a upi://pay URI.
     */
    fun parse(uri: Uri?): UpiPaymentDetails? {
        if (uri == null) return null
        if (uri.scheme?.lowercase() != "upi") return null

        val payeeVpa = uri.getQueryParameter("pa")?.trim() ?: return null
        val payeeName = uri.getQueryParameter("pn")?.trim() ?: "Unknown Payee"
        val note = uri.getQueryParameter("tn")?.trim() ?: ""
        val txRef = uri.getQueryParameter("tr")?.trim() ?: ""

        val rawAmount = uri.getQueryParameter("am")?.trim()
        val amount = rawAmount?.toDoubleOrNull() ?: 0.0

        return UpiPaymentDetails(
            payeeVpa = payeeVpa,
            payeeName = payeeName,
            amount = amount,
            note = note,
            transactionRef = txRef,
            rawUri = uri.toString()
        )
    }

    fun parse(uriString: String?): UpiPaymentDetails? {
        if (uriString.isNullOrBlank()) return null
        return try {
            parse(Uri.parse(uriString))
        } catch (e: Exception) {
            null
        }
    }
}
