package com.smartoffice.iam;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
public class OtpService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final Map<String, String> localOtpStore = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    public OtpService(@Autowired(required = false) RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String generateOtp(String userId, String phoneNumber) {
        String otpCode = String.format("%06d", random.nextInt(1000000));
        String redisKey = "otp:" + userId;

        if (redisTemplate != null) {
            try {
                redisTemplate.opsForValue().set(redisKey, otpCode, 5, TimeUnit.MINUTES);
            } catch (Exception ignored) {
                localOtpStore.put(userId, otpCode);
            }
        } else {
            localOtpStore.put(userId, otpCode);
        }

        System.out.println("[SMS Gateway] Sending 2FA OTP Code '" + otpCode + "' to phone " + phoneNumber);
        return otpCode;
    }

    public boolean verifyOtp(String userId, String inputOtp) {
        String redisKey = "otp:" + userId;
        String storedOtp = null;

        if (redisTemplate != null) {
            try {
                Object val = redisTemplate.opsForValue().get(redisKey);
                if (val != null) {
                    storedOtp = val.toString();
                }
            } catch (Exception ignored) {
                storedOtp = localOtpStore.get(userId);
            }
        } else {
            storedOtp = localOtpStore.get(userId);
        }

        if (storedOtp != null && storedOtp.equals(inputOtp)) {
            if (redisTemplate != null) {
                try {
                    redisTemplate.delete(redisKey);
                } catch (Exception ignored) {
                    localOtpStore.remove(userId);
                }
            } else {
                localOtpStore.remove(userId);
            }
            return true;
        }

        return false;
    }
}
