package com.eclipse.interloc.ui

import android.annotation.SuppressLint
import android.content.Intent
import android.os.Bundle
import android.view.View
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewAssetLoader.AssetsPathHandler
import androidx.webkit.WebViewAssetLoader.InternalStoragePathHandler
import com.eclipse.interloc.R
import com.eclipse.interloc.bridge.InterlocBridge
import com.eclipse.interloc.databinding.ActivityMainBinding
import com.eclipse.interloc.utils.PublishIdManager

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var assetLoader: WebViewAssetLoader
    private var initialPayload: String? = null

    companion object {
        const val EXTRA_PAYLOAD = "com.eclipse.interloc.EXTRA_PAYLOAD"
        private const val PROD_WEB_URL = "https://interloc.eclipseindia.xyz/app"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        initialPayload = intent?.getStringExtra(EXTRA_PAYLOAD)

        setupAssetLoader()
        setupWebView()
        setupBackNavigation()
        loadEntryPoint()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val newPayload = intent.getStringExtra(EXTRA_PAYLOAD)
        if (!newPayload.isNullOrBlank()) {
            // Forward payload dynamically into active webview
            val escapedPayload = newPayload.replace("'", "\\'").replace("\n", "\\n")
            binding.webView.evaluateJavascript("window.onNativePayloadReceived?.('$escapedPayload')", null)
        }
    }

    private fun setupAssetLoader() {
        val builder = WebViewAssetLoader.Builder()
            .setDomain("appassets.androidplatform.net")
            .addPathHandler("/assets/", AssetsPathHandler(this))

        // If local offline bundle exists in internal storage, mount it
        if (PublishIdManager.hasLocalCachedBundle()) {
            builder.addPathHandler("/internal/", InternalStoragePathHandler(this, PublishIdManager.getActiveBundleDir()))
        }

        assetLoader = builder.build()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        val settings = binding.webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.cacheMode = WebSettings.LOAD_DEFAULT

        // Strict security boundaries
        settings.allowFileAccess = false
        settings.allowContentAccess = false

        // Bridge registration
        binding.webView.addJavascriptInterface(
            InterlocBridge(this, initialPayload),
            "InterlocNative"
        )

        binding.webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }

            override fun onPageFinished(view: WebView, url: String) {
                super.onPageFinished(view, url)
                binding.progressBar.visibility = View.GONE
            }
        }
    }

    private fun loadEntryPoint() {
        binding.progressBar.visibility = View.VISIBLE
        if (PublishIdManager.hasLocalCachedBundle()) {
            // Instant offline boot from cached local bundle
            binding.webView.loadUrl("https://appassets.androidplatform.net/internal/index.html")
        } else {
            // Live hosted consumer shell
            binding.webView.loadUrl(PROD_WEB_URL)
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (binding.webView.canGoBack()) {
                    binding.webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }
}
