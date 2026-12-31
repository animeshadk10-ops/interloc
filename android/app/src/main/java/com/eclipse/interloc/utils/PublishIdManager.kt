package com.eclipse.interloc.utils

import android.content.Context
import android.content.SharedPreferences
import android.util.Log
import java.io.File

object PublishIdManager {

    private const val TAG = "PublishIdManager"
    private const val PREFS_NAME = "interloc_ota_prefs"
    private const val KEY_PUBLISH_ID = "active_publish_id"
    private const val DEFAULT_PUBLISH_ID = "pub_bootstrap_v1"

    private lateinit var prefs: SharedPreferences
    private lateinit var appFilesDir: File

    fun init(context: Context) {
        prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        appFilesDir = context.filesDir
    }

    /**
     * Retrieves the active Publish ID version tag.
     */
    fun getActivePublishId(): String {
        return prefs.getString(KEY_PUBLISH_ID, DEFAULT_PUBLISH_ID) ?: DEFAULT_PUBLISH_ID
    }

    /**
     * Resolves the active local bundle directory in internal storage.
     */
    fun getActiveBundleDir(): File {
        val dir = File(appFilesDir, "www/active_bundle")
        if (!dir.exists()) {
            dir.mkdirs()
        }
        return dir
    }

    /**
     * Verifies if local cached web assets exist in internal storage.
     */
    fun hasLocalCachedBundle(): Boolean {
        val indexFile = File(getActiveBundleDir(), "index.html")
        return indexFile.exists() && indexFile.length() > 0
    }

    /**
     * Updates active publish ID following an OTA bundle download and checksum verification.
     */
    fun updatePublishId(newPublishId: String) {
        Log.i(TAG, "Promoting new Publish ID: $newPublishId")
        prefs.edit().putString(KEY_PUBLISH_ID, newPublishId).apply()
    }
}
