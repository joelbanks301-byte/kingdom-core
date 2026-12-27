package com.kingdomcore.jarvis.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Service
public class SupabaseAiGateway {

    private final HttpClient httpClient;
    private final String supabaseUrl;
    private final String publishableKey;

    public SupabaseAiGateway(
            @Value("${supabase.url}") String supabaseUrl,
            @Value("${supabase.publishable-key}") String publishableKey) {

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        this.supabaseUrl = supabaseUrl;
        this.publishableKey = publishableKey;
    }

    public GatewayResponse chat(
            String authorizationHeader,
            String jsonBody)
            throws IOException, InterruptedException {

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(supabaseUrl + "/functions/v1/ai"))
                .timeout(Duration.ofSeconds(60))
                .header("Content-Type", "application/json")
                .header("apikey", publishableKey)
                .header("Authorization", authorizationHeader)
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        HttpResponse<String> response = httpClient.send(
                request,
                HttpResponse.BodyHandlers.ofString());

        return new GatewayResponse(
                response.statusCode(),
                response.body());
    }

    public record GatewayResponse(int statusCode, String body) {
    }
}
