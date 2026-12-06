package com.expense.service;

import com.expense.dto.*;
import com.expense.entity.User;
import com.expense.exception.BadRequestException;
import com.expense.exception.ResourceNotFoundException;
import com.expense.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class UserService {

    private final UserRepository users;
    private final PasswordEncoder encoder;

    public UserService(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    public UserResponse profile(Long userId) {
        return UserResponse.from(find(userId));
    }

    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = find(userId);
        user.setFullName(request.fullName().trim()); // saved automatically when the transaction ends
        return UserResponse.from(user);
    }

    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = find(userId);
        if (!encoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        user.setPassword(encoder.encode(request.newPassword()));
    }

    private User find(Long userId) {
        return users.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
