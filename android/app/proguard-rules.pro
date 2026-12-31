# Proguard rules for Interloc
-keepattributes JavascriptInterface
-keepclassmembers class com.eclipse.interloc.bridge.InterlocBridge {
    public *;
}
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Retrofit & Gson
-keepattributes Signature
-keepattributes *Annotation*
-keep class com.eclipse.interloc.network.** { *; }
