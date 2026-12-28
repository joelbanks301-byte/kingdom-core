package com.kingdomcore.jarvis.controller;

import com.kingdomcore.jarvis.service.SupabaseAiGateway;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;

@RestController
@RequestMapping("/api/jarvis")
@CrossOrigin(origins = "https://joelbanks301-byte.github.io")
public class ChatController {

    private final SupabaseAiGateway aiGateway;

    public ChatController(SupabaseAiGateway aiGateway) {
        this.aiGateway = aiGateway;
    }

    @PostMapping(
        value = "/chat",
        consumes = MediaType.APPLICATION_JSON_VALUE,
        produces = MediaType.APPLICATION_JSON_VALUE
    )
    public ResponseEntity<String> chat(
            @RequestHeader("Authorization") String authorization,
            @RequestBody String jsonBody) {

        try {
            var result = aiGateway.chat(authorization, jsonBody);

            return ResponseEntity
                    .status(result.statusCode())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(result.body());

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ResponseEntity.internalServerError()
                    .body("{\"error\":\"Request interrupted\"}");

        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body("{\"error\":\"AI gateway unavailable\"}");
        }
    }
}
