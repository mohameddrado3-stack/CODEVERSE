package com.codeverse.app;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The phone's own text-size setting, for the web layer.
 *
 * Android exposes it as Configuration.fontScale: 1.0 at the default size and up to 2.0 at the
 * largest. The WebView does not apply it to CSS on its own, so the app reads it here and scales its
 * text with it. Nothing else crosses this bridge.
 */
@CapacitorPlugin(name = "FontScale")
public class FontScalePlugin extends Plugin {

    @PluginMethod
    public void getFontScale(PluginCall call) {
        float scale = getContext().getResources().getConfiguration().fontScale;
        JSObject result = new JSObject();
        result.put("scale", (double) scale);
        call.resolve(result);
    }
}
