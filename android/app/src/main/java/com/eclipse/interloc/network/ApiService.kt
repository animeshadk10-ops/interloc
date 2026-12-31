package com.eclipse.interloc.network

import com.google.gson.annotations.SerializedName
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Query

// Request DTOs
data class MessageScanReq(
    @SerializedName("text") val text: String,
    @SerializedName("source_sender") val sourceSender: String? = null,
    @SerializedName("user_locale") val userLocale: String? = "en"
)

data class PaymentScanReq(
    @SerializedName("payee_vpa") val payeeVpa: String,
    @SerializedName("amount") val amount: Double,
    @SerializedName("is_new_payee") val isNewPayee: Boolean = true,
    @SerializedName("hour_of_day") val hourOfDay: Int? = null,
    @SerializedName("frequency_in_10m") val frequencyIn10m: Int = 1,
    @SerializedName("user_locale") val userLocale: String? = "en"
)

// Response DTOs
data class MessageScanRes(
    @SerializedName("risk_tier") val riskTier: String,
    @SerializedName("risk_score") val riskScore: Double,
    @SerializedName("detected_category") val detectedCategory: String,
    @SerializedName("plain_explanation") val plainExplanation: String
)

data class PaymentScanRes(
    @SerializedName("risk_tier") val riskTier: String,
    @SerializedName("risk_score") val riskScore: Double,
    @SerializedName("plain_explanation") val plainExplanation: String,
    @SerializedName("action_recommendation") val actionRecommendation: String
)

data class ManifestRes(
    @SerializedName("publish_id") val publishId: String,
    @SerializedName("version") val version: String,
    @SerializedName("bundle_url") val bundleUrl: String,
    @SerializedName("sha256_checksum") val sha256Checksum: String,
    @SerializedName("is_active") val isActive: Boolean
)

interface ApiService {

    @POST("/api/v1/scan/message")
    suspend fun scanMessage(@Body request: MessageScanReq): Response<MessageScanRes>

    @POST("/api/v1/scan/payment")
    suspend fun scanPayment(@Body request: PaymentScanReq): Response<PaymentScanRes>

    @GET("/api/v1/client/manifest")
    suspend fun getManifest(): Response<ManifestRes>
}
