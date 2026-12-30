package com.aalayam.familytree;

import android.app.Activity;
import androidx.annotation.NonNull;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {

    private BillingClient billingClient;
    private final Map<String, ProductDetails> cachedProducts = new HashMap<>();
    private PluginCall pendingPurchaseCall;
    private String pendingProductId;
    private String pendingProductType;

    @Override
    public void load() {
        super.load();
        ensureBillingClient();
    }

    @Override
    protected void handleOnDestroy() {
        if (billingClient != null) {
            billingClient.endConnection();
            billingClient = null;
        }
        super.handleOnDestroy();
    }

    private synchronized BillingClient ensureBillingClient() {
        if (billingClient == null) {
            PendingPurchasesParams pendingParams = PendingPurchasesParams.newBuilder()
                .enableOneTimeProducts()
                .enablePrepaidPlans()
                .build();
            billingClient = BillingClient.newBuilder(getContext())
                .setListener(this)
                .enablePendingPurchases(pendingParams)
                .enableAutoServiceReconnection()
                .build();
        }
        return billingClient;
    }

    private void withConnectedClient(Runnable onReady, PluginCall errorCall) {
        BillingClient client = ensureBillingClient();
        if (client.isReady()) {
            onReady.run();
            return;
        }
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) {
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    onReady.run();
                } else {
                    errorCall.reject(
                        "Google Play Billing unavailable: " + billingResult.getDebugMessage(),
                        String.valueOf(billingResult.getResponseCode())
                    );
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                // enableAutoServiceReconnection handles reconnection automatically.
            }
        });
    }

    @PluginMethod
    public void queryProducts(PluginCall call) {
        String packId = call.getString("packProductId", "");
        String premiumId = call.getString("premiumProductId", "");
        withConnectedClient(() -> {
            JSObject result = new JSObject();
            querySingleType(packId, BillingClient.ProductType.INAPP, packInfo -> {
                if (packInfo != null) result.put("pack", packInfo);
                querySingleType(premiumId, BillingClient.ProductType.SUBS, premInfo -> {
                    if (premInfo != null) result.put("premium", premInfo);
                    call.resolve(result);
                }, call);
            }, call);
        }, call);
    }

    private interface ProductCallback {
        void onResult(JSObject info);
    }

    private void querySingleType(String productId, String productType, ProductCallback cb, PluginCall errorCall) {
        if (productId == null || productId.trim().isEmpty()) {
            cb.onResult(null);
            return;
        }
        QueryProductDetailsParams.Product product = QueryProductDetailsParams.Product.newBuilder()
            .setProductId(productId)
            .setProductType(productType)
            .build();
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
            .setProductList(Collections.singletonList(product))
            .build();
        ensureBillingClient().queryProductDetailsAsync(params, (billingResult, queryResult) -> {
            if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                errorCall.reject(
                    "Unable to query Google Play product: " + billingResult.getDebugMessage(),
                    String.valueOf(billingResult.getResponseCode())
                );
                return;
            }
            List<ProductDetails> list = queryResult.getProductDetailsList();
            if (list == null || list.isEmpty()) {
                cb.onResult(null);
                return;
            }
            ProductDetails details = list.get(0);
            cachedProducts.put(productType + ":" + details.getProductId(), details);
            JSObject info = new JSObject();
            info.put("productId", details.getProductId());
            info.put("productType", productType);
            info.put("title", details.getTitle());
            if (BillingClient.ProductType.INAPP.equals(productType)) {
                ProductDetails.OneTimePurchaseOfferDetails offer = details.getOneTimePurchaseOfferDetails();
                if (offer != null) {
                    info.put("price", offer.getFormattedPrice());
                    if (offer.getOfferToken() != null) info.put("offerToken", offer.getOfferToken());
                }
            } else {
                List<ProductDetails.SubscriptionOfferDetails> offers = details.getSubscriptionOfferDetails();
                if (offers != null && !offers.isEmpty()) {
                    ProductDetails.SubscriptionOfferDetails offer = offers.get(0);
                    info.put("offerToken", offer.getOfferToken());
                    info.put("basePlanId", offer.getBasePlanId());
                    List<ProductDetails.PricingPhase> phases = offer.getPricingPhases().getPricingPhaseList();
                    if (!phases.isEmpty()) {
                        info.put("price", phases.get(phases.size() - 1).getFormattedPrice());
                    }
                }
            }
            cb.onResult(info);
        });
    }

    @PluginMethod
    public void purchase(PluginCall call) {
        String productId = call.getString("productId", "");
        String productType = call.getString("productType", BillingClient.ProductType.INAPP);
        String offerToken = call.getString("offerToken", "");
        String accountId = call.getString("accountId", "");
        if (productId == null || productId.trim().isEmpty()) {
            call.reject("Missing productId");
            return;
        }
        Activity activity = getActivity();
        if (activity == null) {
            call.reject("Activity unavailable");
            return;
        }
        if (pendingPurchaseCall != null) {
            call.reject("Another purchase is already in progress.");
            return;
        }
        withConnectedClient(() -> {
            ProductDetails cached = cachedProducts.get(productType + ":" + productId);
            if (cached != null) {
                launchFlow(activity, cached, productType, offerToken, accountId, call);
                return;
            }
            QueryProductDetailsParams.Product product = QueryProductDetailsParams.Product.newBuilder()
                .setProductId(productId)
                .setProductType(productType)
                .build();
            QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                .setProductList(Collections.singletonList(product))
                .build();
            ensureBillingClient().queryProductDetailsAsync(params, (billingResult, queryResult) -> {
                if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    call.reject("Unable to load product details: " + billingResult.getDebugMessage());
                    return;
                }
                List<ProductDetails> list = queryResult.getProductDetailsList();
                if (list == null || list.isEmpty()) {
                    call.reject("Product not found in Google Play Console: " + productId);
                    return;
                }
                ProductDetails details = list.get(0);
                cachedProducts.put(productType + ":" + details.getProductId(), details);
                launchFlow(activity, details, productType, offerToken, accountId, call);
            });
        }, call);
    }

    private void launchFlow(
        Activity activity,
        ProductDetails details,
        String productType,
        String requestedOfferToken,
        String accountId,
        PluginCall call
    ) {
        BillingFlowParams.ProductDetailsParams.Builder prodParams = BillingFlowParams.ProductDetailsParams.newBuilder()
            .setProductDetails(details);
        String resolvedOfferToken = requestedOfferToken;
        if ((resolvedOfferToken == null || resolvedOfferToken.isEmpty()) && BillingClient.ProductType.SUBS.equals(productType)) {
            List<ProductDetails.SubscriptionOfferDetails> offers = details.getSubscriptionOfferDetails();
            if (offers != null && !offers.isEmpty()) {
                resolvedOfferToken = offers.get(0).getOfferToken();
            }
        } else if ((resolvedOfferToken == null || resolvedOfferToken.isEmpty()) && BillingClient.ProductType.INAPP.equals(productType)) {
            ProductDetails.OneTimePurchaseOfferDetails offer = details.getOneTimePurchaseOfferDetails();
            if (offer != null && offer.getOfferToken() != null) {
                resolvedOfferToken = offer.getOfferToken();
            }
        }
        if (resolvedOfferToken != null && !resolvedOfferToken.isEmpty()) {
            prodParams.setOfferToken(resolvedOfferToken);
        }
        BillingFlowParams.Builder flowBuilder = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(Collections.singletonList(prodParams.build()));
        if (accountId != null && !accountId.isEmpty()) {
            flowBuilder.setObfuscatedAccountId(accountId);
        }
        pendingPurchaseCall = call;
        pendingProductId = details.getProductId();
        pendingProductType = productType;
        activity.runOnUiThread(() -> {
            BillingResult launchResult = ensureBillingClient().launchBillingFlow(activity, flowBuilder.build());
            if (launchResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                PluginCall failed = pendingPurchaseCall;
                pendingPurchaseCall = null;
                pendingProductId = null;
                pendingProductType = null;
                if (failed != null) {
                    failed.reject(
                        "Unable to start Google Play checkout: " + launchResult.getDebugMessage(),
                        String.valueOf(launchResult.getResponseCode())
                    );
                }
            }
        });
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult billingResult, List<Purchase> purchases) {
        PluginCall call = pendingPurchaseCall;
        String productId = pendingProductId;
        String productType = pendingProductType;
        pendingPurchaseCall = null;
        pendingProductId = null;
        pendingProductType = null;
        if (call == null) return;

        int code = billingResult.getResponseCode();
        if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            call.reject("Purchase cancelled.", "USER_CANCELED");
            return;
        }
        if (code != BillingClient.BillingResponseCode.OK) {
            call.reject(
                billingResult.getDebugMessage().isEmpty() ? "Google Play purchase failed." : billingResult.getDebugMessage(),
                String.valueOf(code)
            );
            return;
        }
        JSArray out = new JSArray();
        if (purchases != null) {
            for (Purchase p : purchases) {
                out.put(toPurchaseJson(p, productType != null ? productType : BillingClient.ProductType.INAPP));
            }
        }
        JSObject res = new JSObject();
        res.put("productId", productId);
        res.put("purchases", out);
        call.resolve(res);
    }

    @PluginMethod
    public void acknowledgePurchase(PluginCall call) {
        String token = call.getString("purchaseToken", "");
        if (token == null || token.trim().isEmpty()) {
            call.reject("Missing purchaseToken");
            return;
        }
        withConnectedClient(() -> {
            AcknowledgePurchaseParams params = AcknowledgePurchaseParams.newBuilder()
                .setPurchaseToken(token)
                .build();
            ensureBillingClient().acknowledgePurchase(params, billingResult -> {
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    call.resolve();
                } else {
                    call.reject("Acknowledge failed: " + billingResult.getDebugMessage());
                }
            });
        }, call);
    }

    @PluginMethod
    public void queryPurchases(PluginCall call) {
        withConnectedClient(() -> {
            List<JSObject> combined = new ArrayList<>();
            QueryPurchasesParams inappParams = QueryPurchasesParams.newBuilder()
                .setProductType(BillingClient.ProductType.INAPP)
                .build();
            ensureBillingClient().queryPurchasesAsync(inappParams, (res1, list1) -> {
                if (res1.getResponseCode() == BillingClient.BillingResponseCode.OK && list1 != null) {
                    for (Purchase p : list1) combined.add(toPurchaseJson(p, BillingClient.ProductType.INAPP));
                }
                QueryPurchasesParams subsParams = QueryPurchasesParams.newBuilder()
                    .setProductType(BillingClient.ProductType.SUBS)
                    .build();
                ensureBillingClient().queryPurchasesAsync(subsParams, (res2, list2) -> {
                    if (res2.getResponseCode() == BillingClient.BillingResponseCode.OK && list2 != null) {
                        for (Purchase p : list2) combined.add(toPurchaseJson(p, BillingClient.ProductType.SUBS));
                    }
                    JSArray arr = new JSArray();
                    for (JSObject item : combined) arr.put(item);
                    JSObject ret = new JSObject();
                    ret.put("purchases", arr);
                    call.resolve(ret);
                });
            });
        }, call);
    }

    private static JSObject toPurchaseJson(Purchase p, String productType) {
        JSObject obj = new JSObject();
        JSArray products = new JSArray();
        for (String pid : p.getProducts()) products.put(pid);
        obj.put("products", products);
        obj.put("productId", p.getProducts().isEmpty() ? "" : p.getProducts().get(0));
        obj.put("productType", productType);
        obj.put("purchaseToken", p.getPurchaseToken());
        obj.put("orderId", p.getOrderId() != null ? p.getOrderId() : "");
        obj.put("purchaseState", p.getPurchaseState());
        obj.put("isAcknowledged", p.isAcknowledged());
        return obj;
    }
}
