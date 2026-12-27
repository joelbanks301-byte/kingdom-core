package com.kingdomcore.jarvis.controller;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
@org.springframework.web.bind.annotation.CrossOrigin(origins = "https://joelbanks301-byte.github.io")
@RestController
@RequestMapping("/api/jarvis")
public class StatusController {

    @GetMapping("/status")
    public Map<String, String> status() {
        return Map.of(
            "name", "KINGDOM CORE JARVIS",
            "status", "CORE INITIALIZED",
            "version", "0.1.0"
        );
    }
}
