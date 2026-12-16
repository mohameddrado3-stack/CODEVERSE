# CODEVERSE release rules.
#
# Capacitor's bridge is reached from JavaScript by name, so R8 must not rename or strip the
# plugin classes or the methods annotated with @JavascriptInterface. Everything here exists to
# keep that bridge working after shrinking; it is not a general obfuscation policy.

-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class * extends com.getcapacitor.Plugin { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
-keepattributes *Annotation*
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Cordova compatibility layer that Capacitor ships with, used only if a Cordova plugin is added.
-keep class com.getcapacitor.cordova.** { *; }
-dontwarn org.apache.cordova.**

# The WebView keeps a reference to the activity by name in a few Capacitor callbacks.
-keepclassmembers class * extends android.app.Activity {
    public void *(android.view.View);
}

# AndroidX and Kotlin metadata are referenced reflectively in places.
-dontwarn org.jetbrains.annotations.**
-keep class androidx.core.** { *; }
-dontwarn androidx.**
