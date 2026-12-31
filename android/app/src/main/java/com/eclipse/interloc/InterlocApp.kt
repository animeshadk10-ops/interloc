package com.eclipse.interloc

import android.app.Application
import android.util.Log
import com.eclipse.interloc.utils.PublishIdManager

class InterlocApp : Application() {

    companion object {
        const val TAG = "InterlocApp"
        lateinit var instance: InterlocApp
            private set
    }

    override fun onCreate() {
        super.onCreate()
        instance = this
        Log.i(TAG, "Initializing Interloc ScamShield native runtime...")

        // Initialize Publish ID offline asset manager
        PublishIdManager.init(this)
    }
}
