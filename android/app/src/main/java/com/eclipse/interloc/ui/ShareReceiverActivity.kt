package com.eclipse.interloc.ui

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity

class ShareReceiverActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (intent?.action == Intent.ACTION_SEND && intent.type == "text/plain") {
            val sharedText = intent.getStringExtra(Intent.EXTRA_TEXT)
            if (!sharedText.isNullOrBlank()) {
                // Forward the shared message into MainActivity's scanner
                val launchIntent = Intent(this, MainActivity::class.java).apply {
                    putExtra(MainActivity.EXTRA_PAYLOAD, sharedText)
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                }
                startActivity(launchIntent)
            }
        }

        // Finish immediately to preserve seamless native transition
        finish()
    }
}
