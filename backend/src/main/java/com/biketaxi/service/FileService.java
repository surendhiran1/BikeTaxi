package com.biketaxi.service;

import com.biketaxi.entity.Driver;
import com.biketaxi.repository.DriverRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileService {

    private final String UPLOAD_DIR = "uploads/";

    @Autowired
    private DriverRepository driverRepository;

    public String uploadFile(MultipartFile file, String type) throws IOException {
        // Basic validation
        if (file.isEmpty()) {
            throw new IOException("File is empty");
        }

        // Check file type based on document type
        String contentType = file.getContentType();
        boolean isPdfType = "license".equals(type) || "rc".equals(type) || "insurance".equals(type);
        boolean isImageType = "bike-photo".equals(type) || "profile".equals(type);

        if (isPdfType) {
            if (!"application/pdf".equals(contentType)) {
                throw new IOException("Only PDF files are allowed for " + type);
            }
        } else if (isImageType) {
            if (!contentType.startsWith("image/")) {
                throw new IOException("Only image files are allowed for " + type);
            }
        } else {
            throw new IOException("Unsupported file type: " + type);
        }

        // Check file size (max 5MB)
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IOException("File size exceeds 5MB");
        }

        // Create directory if not exists
        Path uploadPath = Paths.get(UPLOAD_DIR + type);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        String filename = UUID.randomUUID().toString() + extension;

        // Save file
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath);

        // Return URL (for local, return relative path)
        return "/" + UPLOAD_DIR + type + "/" + filename;
    }

    public String uploadBikePhoto(MultipartFile file, Long driverId) throws IOException {
        // Validate file
        if (file.isEmpty()) {
            throw new IOException("File is empty");
        }

        String contentType = file.getContentType();
        if (!contentType.startsWith("image/")) {
            throw new IOException("Only image files are allowed");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IOException("File size exceeds 5MB");
        }

        // Basic bike detection (simple check for common bike features - placeholder)
        // In real implementation, use ML model or API
        // For now, just accept

        // Optional OCR for license plate
        // Placeholder - in real, use Tesseract or API
        // String plate = extractLicensePlate(file);
        // if (!plate.equals(driver.getVehicleNumber())) {
        //     throw new IOException("License plate does not match vehicle number");
        // }

        // Upload file
        String url = uploadFile(file, "bike-photos");

        // Update driver
        Driver driver = driverRepository.findById(driverId).orElseThrow(() -> new RuntimeException("Driver not found"));
        driver.setBikePhotoUrl(url);
        driver.setBikePhotoStatus("PENDING_REVIEW");
        driverRepository.save(driver);

        return url;
    }

    // Placeholder for OCR
    private String extractLicensePlate(MultipartFile file) {
        // Implement OCR logic here
        return "KA01AB1234"; // Dummy
    }
}
