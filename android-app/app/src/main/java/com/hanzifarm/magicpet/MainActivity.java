package com.hanzifarm.magicpet;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresApi;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * Google Play Ready Android Shell for 《魔法寵物國語樂園》:
 * - Offline bundled web app via secure WebViewAssetLoader origin (https://appassets.androidplatform.net)
 * - Supports Play Asset Delivery install-time pack (:asset_audio) seamlessly merged into AssetManager
 * - Native Android TextToSpeech (zh-TW) bridge + call/background audio pause
 * - Android 15/16 Edge-to-Edge safe insets, tablet + phone large screen support, zero ads/tracking
 */
public class MainActivity extends AppCompatActivity implements TextToSpeech.OnInitListener {
    private static final String APP_ENTRY_URL = "https://appassets.androidplatform.net/assets/www/index.html";
    private static final long LEGACY_CALL_POLL_MS = 1000L;

    private FrameLayout rootContainer;
    private WebView webView;
    private TextToSpeech tts;
    private AudioManager audioManager;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private Object api31ModeChangedListener = null;
    private boolean callMonitorActive = false;
    private boolean wasInCallMode = false;
    private boolean webViewStopped = false;
    private volatile boolean ttsReady = false;
    private volatile boolean ttsFailed = false;
    private boolean triedGoogleTts = false;
    private boolean alchemyAudioBundled = false;
    private String pendingSpeakText = null;
    private boolean pendingSpeakQueue = false;
    private long lastBackPressMs = 0L;
    private ValueCallback<Uri[]> filePathCallback = null;

    private final ActivityResultLauncher<Intent> fileChooserLauncher =
            registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
                if (filePathCallback == null) return;
                Uri[] results = null;
                if (result.getResultCode() == RESULT_OK && result.getData() != null) {
                    Uri dataUri = result.getData().getData();
                    if (dataUri != null) {
                        results = new Uri[]{dataUri};
                    }
                }
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            });

    private final Runnable legacyCallModePollTask = new Runnable() {
        @Override
        public void run() {
            if (!callMonitorActive) return;
            checkCurrentCallAudioMode();
            mainHandler.postDelayed(this, LEGACY_CALL_POLL_MS);
        }
    };

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        EdgeToEdge.enable(this);
        super.onCreate(savedInstanceState);

        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        alchemyAudioBundled = checkAlchemyAudioAvailable();

        WindowInsetsControllerCompat insetsController =
                WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (insetsController != null) {
            insetsController.setAppearanceLightStatusBars(true);
            insetsController.setAppearanceLightNavigationBars(true);
        }

        tts = new TextToSpeech(getApplicationContext(), this);

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        rootContainer = new FrameLayout(this);
        rootContainer.setBackgroundColor(Color.parseColor("#FFF8EC"));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#FFF8EC"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        rootContainer.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        ViewCompat.setOnApplyWindowInsetsListener(rootContainer, (v, windowInsets) -> {
            Insets safe = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            v.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return windowInsets;
        });
        setContentView(rootContainer);

        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        webView.addJavascriptInterface(new HanziFarmBridge(), "HanziFarmNative");
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(
                    WebView view,
                    ValueCallback<Uri[]> callback,
                    FileChooserParams params
            ) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                try {
                    Intent intent = params.createIntent();
                    fileChooserLauncher.launch(intent);
                    return true;
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
            }
        });

        webView.setWebViewClient(new WebViewClientCompat() {
            @Nullable
            @Override
            public WebResourceResponse shouldInterceptRequest(
                    @NonNull WebView view,
                    @NonNull WebResourceRequest request
            ) {
                Uri url = request.getUrl();
                String host = url.getHost();
                if ("appassets.androidplatform.net".equals(host)) {
                    return assetLoader.shouldInterceptRequest(url);
                }
                // Short-circuit external Google Fonts so offline/slow mobile networks never stall startup or frames
                if ("fonts.googleapis.com".equals(host) || "fonts.gstatic.com".equals(host)) {
                    return new WebResourceResponse(
                            "text/css",
                            "UTF-8",
                            200,
                            "OK",
                            null,
                            new ByteArrayInputStream("".getBytes(StandardCharsets.UTF_8))
                    );
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(
                    @NonNull WebView view,
                    @NonNull WebResourceRequest request
            ) {
                Uri url = request.getUrl();
                // Keep children safely inside bundled local origin
                return url == null || !"appassets.androidplatform.net".equals(url.getHost());
            }
        });

        setupBackNavigation();
        webView.loadUrl(APP_ENTRY_URL);
    }

    private boolean checkAlchemyAudioAvailable() {
        try {
            String[] items = getAssets().list("www/audio/alchemy");
            return items != null && items.length > 0;
        } catch (Exception ignored) {
            return false;
        }
    }

    private void setupBackNavigation() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (webView == null) {
                    finish();
                    return;
                }
                webView.evaluateJavascript(
                        "(function(){ return (window.HanziFarmApp && typeof window.HanziFarmApp.handleAndroidBack === 'function') ? window.HanziFarmApp.handleAndroidBack() : false; })()",
                        result -> {
                            if ("true".equals(result)) {
                                return;
                            }
                            long now = System.currentTimeMillis();
                            if (now - lastBackPressMs < 2000L) {
                                finish();
                            } else {
                                lastBackPressMs = now;
                                Toast.makeText(
                                        MainActivity.this,
                                        "再按一次返回鍵即可離開魔法寵物國語樂園 🐾",
                                        Toast.LENGTH_SHORT
                                ).show();
                            }
                        }
                );
            }
        });
    }

    @Override
    public void onInit(int status) {
        if (status == TextToSpeech.SUCCESS && tts != null) {
            tts.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build());

            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override
                public void onStart(String utteranceId) {}

                @Override
                public void onDone(String utteranceId) {
                    evalJs("window.HanziFarmLifecycle && window.HanziFarmLifecycle.onNativeSpeechDone && window.HanziFarmLifecycle.onNativeSpeechDone();");
                }

                @Override
                public void onError(String utteranceId) {
                    evalJs("window.HanziFarmLifecycle && window.HanziFarmLifecycle.onNativeSpeechDone && window.HanziFarmLifecycle.onNativeSpeechDone();");
                }
            });

            Locale[] chineseLocales = new Locale[]{
                    Locale.TAIWAN,
                    Locale.forLanguageTag("zh-Hant-TW"),
                    Locale.forLanguageTag("zh-HK"),
                    Locale.SIMPLIFIED_CHINESE,
                    Locale.CHINESE
            };
            boolean foundChinese = false;
            for (Locale loc : chineseLocales) {
                int avail = tts.isLanguageAvailable(loc);
                if (avail >= TextToSpeech.LANG_AVAILABLE) {
                    int res = tts.setLanguage(loc);
                    if (res != TextToSpeech.LANG_MISSING_DATA && res != TextToSpeech.LANG_NOT_SUPPORTED) {
                        foundChinese = true;
                        break;
                    }
                }
            }

            if (!foundChinese && !triedGoogleTts) {
                String currentEngine = tts.getDefaultEngine();
                boolean hasGoogleTts = false;
                for (TextToSpeech.EngineInfo info : tts.getEngines()) {
                    if ("com.google.android.tts".equals(info.name)) {
                        hasGoogleTts = true;
                        break;
                    }
                }
                if (hasGoogleTts && !"com.google.android.tts".equals(currentEngine)) {
                    triedGoogleTts = true;
                    try { tts.shutdown(); } catch (Exception ignored) {}
                    ttsReady = false;
                    tts = new TextToSpeech(getApplicationContext(), this, "com.google.android.tts");
                    return;
                }
            }

            if (!foundChinese) {
                try { tts.setLanguage(Locale.getDefault()); } catch (Exception ignored) {}
            }

            tts.setSpeechRate(0.95f);
            tts.setPitch(1.04f);
            ttsReady = true;
            ttsFailed = false;

            if (pendingSpeakText != null && !pendingSpeakText.trim().isEmpty()) {
                final String toSpeak = pendingSpeakText;
                final boolean q = pendingSpeakQueue;
                pendingSpeakText = null;
                pendingSpeakQueue = false;
                speakOnUi(toSpeak, q);
            }
        } else if (!triedGoogleTts) {
            triedGoogleTts = true;
            try { if (tts != null) tts.shutdown(); } catch (Exception ignored) {}
            ttsReady = false;
            tts = new TextToSpeech(getApplicationContext(), this, "com.google.android.tts");
        } else {
            ttsReady = false;
            ttsFailed = true;
        }
    }

    private void speakOnUi(final String text, final boolean queue) {
        runOnUiThread(() -> {
            if (tts == null || !ttsReady || text == null || text.trim().isEmpty()) return;
            Bundle params = new Bundle();
            params.putInt(TextToSpeech.Engine.KEY_PARAM_STREAM, AudioManager.STREAM_MUSIC);
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
            int mode = queue ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH;
            int res = tts.speak(text, mode, params, "hf_" + System.currentTimeMillis());
            if (res == TextToSpeech.ERROR) {
                pendingSpeakText = text;
                pendingSpeakQueue = false;
                ttsReady = false;
                try { tts.shutdown(); } catch (Exception ignored) {}
                tts = new TextToSpeech(getApplicationContext(), MainActivity.this);
            }
        });
    }

    private boolean isRealCallAudioMode(int mode) {
        return mode == AudioManager.MODE_RINGTONE
                || mode == AudioManager.MODE_IN_CALL
                || mode == AudioManager.MODE_IN_COMMUNICATION;
    }

    private void handleAudioModeChanged(int mode) {
        boolean inCallNow = isRealCallAudioMode(mode);
        if (inCallNow && !wasInCallMode) {
            wasInCallMode = true;
            if (tts != null) {
                try { tts.stop(); } catch (Exception ignored) {}
            }
            evalJs("window.HanziFarmLifecycle && window.HanziFarmLifecycle.onAppBackground && window.HanziFarmLifecycle.onAppBackground('call');");
        } else if (!inCallNow && wasInCallMode) {
            wasInCallMode = false;
            evalJs("window.HanziFarmLifecycle && window.HanziFarmLifecycle.onAppForeground && window.HanziFarmLifecycle.onAppForeground('call_ended');");
        }
    }

    private void checkCurrentCallAudioMode() {
        if (audioManager == null) return;
        try {
            handleAudioModeChanged(audioManager.getMode());
        } catch (Exception ignored) {}
    }

    private void startCallModeMonitor() {
        if (audioManager == null || callMonitorActive) return;
        callMonitorActive = true;
        checkCurrentCallAudioMode();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            api31ModeChangedListener = Api31AudioModeHelper.register(
                    audioManager,
                    getMainExecutor(),
                    this::handleAudioModeChanged
            );
        } else {
            mainHandler.removeCallbacks(legacyCallModePollTask);
            mainHandler.postDelayed(legacyCallModePollTask, LEGACY_CALL_POLL_MS);
        }
    }

    private void stopCallModeMonitor() {
        callMonitorActive = false;
        mainHandler.removeCallbacks(legacyCallModePollTask);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && audioManager != null && api31ModeChangedListener != null) {
            Api31AudioModeHelper.unregister(audioManager, api31ModeChangedListener);
            api31ModeChangedListener = null;
        }
    }

    @RequiresApi(Build.VERSION_CODES.S)
    private static final class Api31AudioModeHelper {
        interface ModeCallback {
            void onModeChanged(int mode);
        }

        static Object register(
                @NonNull AudioManager am,
                @NonNull java.util.concurrent.Executor executor,
                @NonNull ModeCallback callback
        ) {
            AudioManager.OnModeChangedListener listener = callback::onModeChanged;
            try {
                am.addOnModeChangedListener(executor, listener);
                return listener;
            } catch (Exception ignored) {
                return null;
            }
        }

        static void unregister(@NonNull AudioManager am, @NonNull Object listenerObj) {
            if (listenerObj instanceof AudioManager.OnModeChangedListener) {
                try {
                    am.removeOnModeChangedListener((AudioManager.OnModeChangedListener) listenerObj);
                } catch (Exception ignored) {}
            }
        }
    }

    @Override
    protected void onStart() {
        super.onStart();
        if (webView != null && webViewStopped) {
            webViewStopped = false;
            webView.resumeTimers();
            webView.onResume();
            evalJs("window.HanziFarmLifecycle && window.HanziFarmLifecycle.onAppForeground && window.HanziFarmLifecycle.onAppForeground('activity_start');");
        }
        startCallModeMonitor();
    }

    @Override
    protected void onResume() {
        super.onResume();
        checkCurrentCallAudioMode();
    }

    @Override
    protected void onStop() {
        stopCallModeMonitor();
        if (tts != null) {
            try { tts.stop(); } catch (Exception ignored) {}
        }
        if (webView != null) {
            webViewStopped = true;
            try {
                webView.evaluateJavascript(
                        "window.HanziFarmLifecycle && window.HanziFarmLifecycle.onAppBackground && window.HanziFarmLifecycle.onAppBackground('activity_stop');",
                        null
                );
            } catch (Exception ignored) {}
            webView.onPause();
            webView.pauseTimers();
        }
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        stopCallModeMonitor();
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        if (webView != null) {
            webView.removeJavascriptInterface("HanziFarmNative");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private void evalJs(@NonNull String script) {
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(script, null);
            }
        });
    }

    public class HanziFarmBridge {
        @JavascriptInterface
        public boolean isAndroidApp() {
            return true;
        }

        @JavascriptInterface
        public String getAppVersion() {
            return BuildConfig.VERSION_NAME;
        }

        @JavascriptInterface
        public boolean hasAlchemyAudio() {
            return alchemyAudioBundled;
        }

        @JavascriptInterface
        public boolean speak(String text, boolean queue) {
            if (text == null || text.trim().isEmpty()) return true;
            if (ttsFailed || tts == null) return false;
            if (!ttsReady) {
                pendingSpeakText = text;
                pendingSpeakQueue = queue;
                return true;
            }
            speakOnUi(text, queue);
            return true;
        }

        @JavascriptInterface
        public void cancelSpeech() {
            pendingSpeakText = null;
            pendingSpeakQueue = false;
            runOnUiThread(() -> {
                if (tts != null) {
                    tts.stop();
                }
            });
        }
    }
}
