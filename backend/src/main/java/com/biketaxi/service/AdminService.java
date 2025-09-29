package com.biketaxi.service;

import com.biketaxi.entity.Admin;
import com.biketaxi.entity.Driver;
import com.biketaxi.repository.AdminRepository;
import com.biketaxi.service.DriverService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class AdminService {

    @Autowired
    private AdminRepository adminRepository;
    
    public Admin createAdmin(Admin admin) {
        // Check if admin already exists
        if (adminRepository.existsByEmail(admin.getEmail())) {
            throw new RuntimeException("Admin with this email already exists");
        }
        
        return adminRepository.save(admin);
    }
    
    public Admin getAdminById(Long id) {
        Optional<Admin> adminOpt = adminRepository.findById(id);
        if (adminOpt.isEmpty()) {
            throw new RuntimeException("Admin not found");
        }
        return adminOpt.get();
    }
    
    public List<Admin> getAllAdmins() {
        return adminRepository.findAll();
    }
    
    public Admin updateAdmin(Long id, Admin admin) {
        Optional<Admin> existingAdminOpt = adminRepository.findById(id);
        if (existingAdminOpt.isEmpty()) {
            throw new RuntimeException("Admin not found");
        }
        
        Admin existingAdmin = existingAdminOpt.get();
        
        // Check if email is being changed and if it's already taken
        if (!existingAdmin.getEmail().equals(admin.getEmail()) && 
            adminRepository.existsByEmail(admin.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        
        admin.setId(id);
        return adminRepository.save(admin);
    }
    
    public void deleteAdmin(Long id) {
        if (!adminRepository.existsById(id)) {
            throw new RuntimeException("Admin not found");
        }
        adminRepository.deleteById(id);
    }
    
    public Admin getAdminByEmail(String email) {
        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isEmpty()) {
            throw new RuntimeException("Admin not found");
        }
        return adminOpt.get();
    }
    
    public Admin deactivateAdmin(Long id) {
        Optional<Admin> adminOpt = adminRepository.findById(id);
        if (adminOpt.isEmpty()) {
            throw new RuntimeException("Admin not found");
        }
        
        Admin admin = adminOpt.get();
        admin.setIsActive(false);
        return adminRepository.save(admin);
    }
    
    public Admin activateAdmin(Long id) {
        Optional<Admin> adminOpt = adminRepository.findById(id);
        if (adminOpt.isEmpty()) {
            throw new RuntimeException("Admin not found");
        }
        
        Admin admin = adminOpt.get();
        admin.setIsActive(true);
        return adminRepository.save(admin);
    }

    @Autowired
    private DriverService driverService;

    public List<Driver> getAllDrivers() {
        return driverService.getAllDrivers();
    }

    public Driver approveDriverDocuments(Long id) {
        return driverService.approveDriverDocuments(id);
    }

    public Driver rejectDriverDocuments(Long id, String rejectionReason) {
        return driverService.rejectDriverDocuments(id, rejectionReason);
    }
}
