package com.eclipse.interloc.bridge

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.webkit.JavascriptInterface
import com.eclipse.interloc.utils.PublishIdManager

class InterlocBridge(
    private val context: Context,
    private val initialPayload: String? = null
) {

    /**
     * Supplies incoming intent payload (e.g. shared text or UPI deep-link) to the webview on load.
     */
    @JavascriptInterface
    fun getInitialPayload(): String {
        return initialPayload ?: ""
    }

    /**
     * Returns the active Publish ID for offline asset tracking.
     */
    @JavascriptInterface
    fun getPublishId(): String {
        return PublishIdManager.getActivePublishId()
    }

    /**
     * Triggers device haptic feedback upon fraud detection.
     */
    @JavascriptInterface
    fun triggerHaptic(type: String) {
        val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val vibratorManager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
            vibratorManager?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }

        vibrator?.let {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val duration = when (type.lowercase()) {
                    "danger" -> 400L
                    "warning" -> 150L
                    else -> 50L
                }
                it.vibrate(VibrationEffect.createOneShot(duration, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                it.vibrate(200L)
            }
        }
    }

    /**
     * Launches native phone dialer for national cybercrime reporting (1930).
     */
    @JavascriptInterface
    fun dialHelpline(number: String) {
        val cleanNumber = if (number.isBlank()) "1930" else number
        val dialIntent = Intent(Intent.ACTION_DIAL).apply {
            data = Uri.parse("tel:$cleanNumber")
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        context.startActivity(dialIntent)
    }

    /**
     * Dispatches native Android share sheet with scam awareness warning.
     */
    @JavascriptInterface
    fun shareWarning(message: String) {
        val sendIntent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, message)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        val chooser = Intent.createChooser(sendIntent, "Share Scam Alert")
        chooser.flags = Intent.FLAG_ACTIVITY_NEW_TASK
        context.startActivity(chooser)
    }
}
