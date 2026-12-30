package com.aalayam.familytree;

import android.os.Bundle;
// import android.view.View;
// import android.view.ViewGroup;
// import android.view.ViewParent;
// import android.view.ViewTreeObserver;
import android.webkit.CookieManager;
// import android.webkit.JavascriptInterface;
import android.webkit.WebView;
// import android.widget.RelativeLayout;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
// import androidx.core.view.ViewCompat;
// import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /* AdMob banner docking temporarily commented out while stabilizing core app layout.
    private volatile boolean bannerDockedTop = false;
    private volatile boolean bannerDockedBottom = false;
    private View rootContainer = null;
    private ViewTreeObserver.OnGlobalLayoutListener bannerLayoutListener = null;
    */

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        setTheme(R.style.AppTheme_NoActionBar);
        EdgeToEdge.enable(this);
        registerPlugin(PlayBillingPlugin.class);
        super.onCreate(savedInstanceState);

        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();
            CookieManager cookieManager = CookieManager.getInstance();
            cookieManager.setAcceptCookie(true);
            cookieManager.setAcceptThirdPartyCookies(webView, true);
            // setupBannerDocking(webView);
        }
        setupBackNavigation();
    }

    private void setupBackNavigation() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = bridge != null ? bridge.getWebView() : null;
                if (webView == null) {
                    moveTaskToBack(true);
                    return;
                }
                webView.evaluateJavascript(
                    "(function(){try{return window.aalayamHandleNativeBack?String(window.aalayamHandleNativeBack()):'false';}catch(e){return 'false';}})()",
                    value -> {
                        String result = value == null ? "" : value.replace("\"", "").trim();
                        if ("true".equals(result)) {
                            return;
                        }
                        if ("exit".equals(result)) {
                            moveTaskToBack(true);
                            return;
                        }
                        if (webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            moveTaskToBack(true);
                        }
                    }
                );
            }
        });
    }

    @Override
    public void onPause() {
        CookieManager.getInstance().flush();
        super.onPause();
    }

    /*
    @Override
    public void onDestroy() {
        if (rootContainer != null && bannerLayoutListener != null) {
            ViewTreeObserver observer = rootContainer.getViewTreeObserver();
            if (observer.isAlive()) {
                observer.removeOnGlobalLayoutListener(bannerLayoutListener);
            }
        }
        bannerLayoutListener = null;
        rootContainer = null;
        super.onDestroy();
    }

    private void setupBannerDocking(final WebView webView) {
        webView.addJavascriptInterface(
            new Object() {
                @JavascriptInterface
                public boolean isTopDocked() {
                    return bannerDockedTop;
                }

                @JavascriptInterface
                public boolean isBottomDocked() {
                    return bannerDockedBottom;
                }
            },
            "AalayamAdHost"
        );

        ViewParent parent = webView.getParent();
        if (!(parent instanceof ViewGroup)) return;
        final ViewGroup container = (ViewGroup) parent;
        rootContainer = container;

        bannerLayoutListener = () -> {
            int parentHeight = container.getHeight();
            if (parentHeight <= 0) return;

            WindowInsetsCompat rootInsets = ViewCompat.getRootWindowInsets(container);
            boolean imeVisible =
                rootInsets != null &&
                rootInsets.isVisible(WindowInsetsCompat.Type.ime()) &&
                rootInsets.getInsets(WindowInsetsCompat.Type.ime()).bottom > 0;

            int topReserve = 0;
            int bottomReserve = 0;

            for (int i = 0; i < container.getChildCount(); i++) {
                View child = container.getChildAt(i);
                if (child == webView || !(child instanceof RelativeLayout)) continue;
                if (child.getVisibility() != View.VISIBLE) continue;

                int childHeight = child.getHeight();
                int childWidth = child.getWidth();
                if (childHeight <= 0 || childWidth <= 0 || childHeight >= parentHeight / 2) continue;

                int top = child.getTop();
                int bottom = child.getBottom();
                if (top + bottom < parentHeight) {
                    topReserve = Math.max(topReserve, bottom);
                } else if (!imeVisible) {
                    bottomReserve = Math.max(bottomReserve, Math.max(0, parentHeight - top));
                }
            }

            ViewGroup.LayoutParams rawParams = webView.getLayoutParams();
            if (rawParams instanceof ViewGroup.MarginLayoutParams) {
                ViewGroup.MarginLayoutParams lp = (ViewGroup.MarginLayoutParams) rawParams;
                if (lp.topMargin != topReserve || lp.bottomMargin != bottomReserve) {
                    lp.topMargin = topReserve;
                    lp.bottomMargin = bottomReserve;
                    webView.setLayoutParams(lp);
                }
            }

            boolean nextTop = topReserve > 0;
            boolean nextBottom = bottomReserve > 0;
            if (nextTop != bannerDockedTop || nextBottom != bannerDockedBottom) {
                bannerDockedTop = nextTop;
                bannerDockedBottom = nextBottom;
                final String script =
                    "try{document.documentElement.classList.toggle('native-ad-docked-top'," + nextTop +
                    ");document.documentElement.classList.toggle('native-ad-docked-bottom'," + nextBottom +
                    ");window.dispatchEvent(new CustomEvent('aalayam:ad-dock-change',{detail:{top:" + nextTop +
                    ",bottom:" + nextBottom + "}}));}catch(e){}";
                webView.post(() -> webView.evaluateJavascript(script, null));
            }
        };

        container.getViewTreeObserver().addOnGlobalLayoutListener(bannerLayoutListener);
    }
    */
}
