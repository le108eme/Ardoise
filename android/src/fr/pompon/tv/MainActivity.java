package fr.pompon.tv;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.util.Locale;

/* Enveloppe Android TV du jeu : le jeu lui-même est assets/index.html (le prototype web). */
public class MainActivity extends Activity {
  private WebView web;
  private TextToSpeech tts;
  private boolean ttsReady = false;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
    web = new WebView(this);
    web.setBackgroundColor(0xFF000000);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(true);
    web.setWebViewClient(new WebViewClient());
    web.addJavascriptInterface(new Voix(), "PomponVoix");
    web.setFocusable(true);
    web.setFocusableInTouchMode(true);
    setContentView(web);
    web.requestFocus();
    hideBars();
    tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
      @Override public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS) return;
        int r = tts.setLanguage(Locale.FRANCE);
        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) tts.setLanguage(Locale.FRENCH);
        tts.setSpeechRate(0.9f);
        tts.setPitch(1.15f);
        ttsReady = true;
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
          @Override public void onStart(String id) {}
          @Override public void onDone(String id) { fin(id); }
          @Override public void onError(String id) { fin(id); }
        });
      }
    });
    if (b != null) web.restoreState(b); else web.loadUrl("file:///android_asset/index.html");
  }

  private void fin(final String id) {
    web.post(new Runnable() { public void run() {
      web.evaluateJavascript("window.__pomponVoixFin&&window.__pomponVoixFin(" + id + ")", null);
    }});
  }

  private void hideBars() {
    if (Build.VERSION.SDK_INT >= 19) {
      getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
  }

  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }

  /* Touche Retour de la télécommande : envoyée au jeu comme Échap. Sur l'accueil, elle ferme l'app. */
  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) {
      if (e.getAction() == KeyEvent.ACTION_UP) {
        web.evaluateJavascript("(window.__pomponRetour?window.__pomponRetour():false)", new android.webkit.ValueCallback<String>() {
          public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
        });
      }
      return true;
    }
    return super.dispatchKeyEvent(e);
  }

  @Override protected void onPause() { super.onPause(); if (tts != null) tts.stop(); web.onPause(); }
  /* Retour dans l'app : on resynchronise la progression partagée (code famille). */
  @Override protected void onResume() { super.onResume(); web.onResume(); hideBars();
    web.evaluateJavascript("window.__ardoiseReprise&&window.__ardoiseReprise()", null); }
  @Override protected void onDestroy() { if (tts != null) tts.shutdown(); web.destroy(); super.onDestroy(); }

  public class Voix {
    @JavascriptInterface public boolean pret() { return ttsReady; }
    @JavascriptInterface public void dire(String texte, int id) {
      if (!ttsReady) { fin(String.valueOf(id)); return; }
      Bundle p = new Bundle();
      tts.speak(texte, TextToSpeech.QUEUE_FLUSH, p, String.valueOf(id));
    }
    @JavascriptInterface public void stop() { if (ttsReady) tts.stop(); }
  }
}
