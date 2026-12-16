package com.codeverse.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // The app reads the system text size through this one plugin.
        registerPlugin(FontScalePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
