package com.notificationengine.repository;

import com.notificationengine.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    boolean existsByDedupeKeyAndCreatedAtAfter(String dedupeKey, LocalDateTime since);

    int countByUserIdAndCreatedAtAfter(String userId, LocalDateTime since);

    List<Notification> findByStatus(String status);

    List<Notification> findTop50ByStatusOrderByCreatedAtDesc(String status);

    long countByStatus(String status);
}
