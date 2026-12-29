-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: kpstt_db
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `appointments`
--

DROP TABLE IF EXISTS `appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointments` (
  `appointment_id` int unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` int unsigned NOT NULL,
  `dentist_id` int unsigned NOT NULL,
  `treatment_id` int unsigned NOT NULL,
  `appointment_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `status` enum('Scheduled','Waiting','In Progress','Completed','Canceled','No-Show','Past Scheduled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Scheduled',
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `consultation_start_time` timestamp NULL DEFAULT NULL,
  `actual_end_time` timestamp NULL DEFAULT NULL,
  `timing_status` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `timing_diff_minutes` int DEFAULT NULL,
  `created_by` int unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`appointment_id`),
  KEY `appointments_patient_id_foreign` (`patient_id`),
  KEY `appointments_treatment_id_foreign` (`treatment_id`),
  KEY `appointments_created_by_foreign` (`created_by`),
  KEY `idx_appt_date_time` (`appointment_date`,`start_time`),
  KEY `idx_dentist_appt_date` (`dentist_id`,`appointment_date`),
  KEY `idx_appt_status` (`status`),
  CONSTRAINT `appointments_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `appointments_dentist_id_foreign` FOREIGN KEY (`dentist_id`) REFERENCES `dentists` (`dentist_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `appointments_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`patient_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `appointments_treatment_id_foreign` FOREIGN KEY (`treatment_id`) REFERENCES `treatments` (`treatment_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
INSERT INTO `appointments` VALUES (1,1,1,2,'2026-10-28','09:00:00','09:30:00','Completed','Subgingival calculus thoroughly removed around anterior region. Patient advised on using soft bristle brush.',NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(2,2,1,3,'2026-10-29','10:30:00','11:00:00','Completed','Class I composite restoration placed on tooth 36 occlusal. Etched, bonded, cured, and occlusion adjusted.',NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(3,3,2,4,'2026-10-30','14:00:00','14:30:00','Completed','Simple extraction of mobile tooth 48. Hemostasis achieved.',NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(4,4,1,2,'2026-11-01','09:30:00','10:00:00','Completed','Supragingival scaling completed without complications.',NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(5,5,1,1,'2026-11-01','10:30:00','11:00:00','In Progress','Patient presented with intermittent pain on upper right quadrant. Periapical X-ray taken.',NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(6,6,2,9,'2026-11-01','11:00:00','11:45:00','Canceled','Patient notified clinic to cancel appointment due to medical emergency.',NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(7,1,1,5,'2026-11-02','09:00:00','10:00:00','Completed',NULL,NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(8,7,1,2,'2026-11-02','10:30:00','11:00:00','No-Show',NULL,NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(9,8,2,6,'2026-11-02','14:00:00','15:00:00','No-Show',NULL,NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(10,9,1,8,'2026-11-02','15:30:00','16:30:00','No-Show',NULL,NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(11,10,1,3,'2026-11-04','09:30:00','10:00:00','No-Show',NULL,NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(12,2,1,2,'2026-11-05','11:00:00','11:30:00','No-Show',NULL,NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(13,3,2,1,'2026-11-06','14:30:00','15:00:00','No-Show',NULL,NULL,NULL,NULL,NULL,1,'2026-11-01 13:35:48',NULL),(26,5,1,1,'2026-10-31','10:00:00','10:30:00','Canceled','Patient called to cancel appointment due to work emergency.',NULL,NULL,NULL,NULL,1,'2026-11-02 14:24:14',NULL),(27,2,1,3,'2026-11-02','11:00:00','11:30:00','Completed','Composite restoration on tooth 16 completed without pain.',NULL,NULL,NULL,NULL,1,'2026-11-02 14:47:03',NULL),(28,10,1,4,'2026-11-02','12:00:00','12:30:00','No-Show','Suture removal post tooth extraction.',NULL,NULL,NULL,NULL,1,'2026-11-02 14:47:03',NULL),(29,4,1,1,'2026-11-02','16:30:00','17:00:00','Canceled','Patient called to reschedule due to traffic.',NULL,NULL,NULL,NULL,1,'2026-11-02 14:47:03',NULL);
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clinic_settings`
--

DROP TABLE IF EXISTS `clinic_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clinic_settings` (
  `setting_id` int unsigned NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `setting_value` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`setting_id`),
  UNIQUE KEY `clinic_settings_setting_key_unique` (`setting_key`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clinic_settings`
--

LOCK TABLES `clinic_settings` WRITE;
/*!40000 ALTER TABLE `clinic_settings` DISABLE KEYS */;
INSERT INTO `clinic_settings` VALUES (1,'clinic_open_time','09:00','Clinic opening time'),(2,'clinic_close_time','17:00','Clinic closing time'),(3,'break_start','13:00','Lunch break start time'),(4,'break_end','14:00','Lunch break end time'),(5,'phone_buffer_minutes','60','Buffer time for phone bookings'),(6,'slot_interval_minutes','30','Standard appointment slot granularity');
/*!40000 ALTER TABLE `clinic_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dentist_leave`
--

DROP TABLE IF EXISTS `dentist_leave`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dentist_leave` (
  `leave_id` int unsigned NOT NULL AUTO_INCREMENT,
  `dentist_id` int unsigned NOT NULL,
  `leave_date` date NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_by` int unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`leave_id`),
  UNIQUE KEY `uq_dentist_leave` (`dentist_id`,`leave_date`),
  KEY `dentist_leave_created_by_foreign` (`created_by`),
  CONSTRAINT `dentist_leave_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `dentist_leave_dentist_id_foreign` FOREIGN KEY (`dentist_id`) REFERENCES `dentists` (`dentist_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dentist_leave`
--

LOCK TABLES `dentist_leave` WRITE;
/*!40000 ALTER TABLE `dentist_leave` DISABLE KEYS */;
INSERT INTO `dentist_leave` VALUES (1,2,'2026-11-15','Attending National Dental Surgery Conference in KL',1,'2026-11-01 13:35:48');
/*!40000 ALTER TABLE `dentist_leave` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dentists`
--

DROP TABLE IF EXISTS `dentists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dentists` (
  `dentist_id` int unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `specialisation` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'General Dentistry',
  `age` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `experience` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `join_date` date DEFAULT NULL,
  `room` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `license_number` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `photo_path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `apc_expiry_date` date DEFAULT NULL,
  `apc_start_date` date DEFAULT NULL,
  `apc_status` enum('valid','expiring','expired') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'valid',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`dentist_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dentists`
--

LOCK TABLES `dentists` WRITE;
/*!40000 ALTER TABLE `dentists` DISABLE KEYS */;
INSERT INTO `dentists` VALUES (1,'Dr. Zarul Ikhwan','Orthodontics & General',NULL,NULL,NULL,'Room 2','+60 19-876 5432','dr.zarul@kpstt.com','MDC-2018-4921','assets/img/dentist-zar.jpg','2026-12-31',NULL,'valid','2026-11-01 13:35:48',NULL),(2,'Dr. Faizal bin Azman','Oral Surgery & Implants',NULL,NULL,NULL,'Room 1','+60 17-654 3210','dr.faizal@kpstt.com','MDC-2020-6184','assets/img/dentist-faizal.jpg','2026-11-20',NULL,'expiring','2026-11-01 13:35:48',NULL);
/*!40000 ALTER TABLE `dentists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'2026_11_01_000001_create_dentists_table',1),(2,'2026_11_01_000002_create_users_table',1),(3,'2026_11_01_000003_create_patients_table',1),(4,'2026_11_01_000004_create_treatments_table',1),(5,'2026_11_01_000005_create_appointments_table',1),(6,'2026_11_01_000006_create_reminders_table',1),(7,'2026_11_01_000007_create_dentist_leave_table',1),(8,'2026_11_01_000008_create_clinic_settings_table',1),(9,'2026_11_04_202222_create_sessions_table',2),(10,'2026_11_04_202223_create_cache_table',2),(11,'2026_11_04_202224_add_performance_indexes_to_tables',2),(12,'2026_12_09_000001_add_profile_and_audit_columns',3),(13,'2026_12_09_000002_add_consultation_timing_columns',3),(14,'2026_12_09_021754_add_timestamps_to_appointments_table',3);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `patients`
--

DROP TABLE IF EXISTS `patients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `patients` (
  `patient_id` int unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone_number` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`patient_id`),
  UNIQUE KEY `patients_phone_number_unique` (`phone_number`),
  KEY `idx_patient_phone` (`phone_number`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `patients`
--

LOCK TABLES `patients` WRITE;
/*!40000 ALTER TABLE `patients` DISABLE KEYS */;
INSERT INTO `patients` VALUES (1,'Aina Sofea Abdullah','+60 12-345 6789','aina.sofea@example.com','2026-11-01 13:35:48'),(2,'Tan Wei Ming','+60 16-789 0123','weiming.tan@example.com','2026-11-01 13:35:48'),(3,'Priya a/p Mohan','+60 17-345 6789','priya.mohan@example.com','2026-11-01 13:35:48'),(4,'Muhammad Faiz bin Harun','+60 13-456 7890','faiz.harun@example.com','2026-11-01 13:35:48'),(5,'Lee Siew Lan','+60 19-331 4482','siewlan.lee@example.com','2026-11-01 13:35:48'),(6,'Suresh a/l Krishnan','+60 14-567 8901','suresh.k@example.com','2026-11-01 13:35:48'),(7,'Siti Khadijah binti Rahman','+60 18-901 2345','khadijah.rahman@example.com','2026-11-01 13:35:48'),(8,'Chong Wei Lun','+60 12-881 2938','weilun.chong@example.com','2026-11-01 13:35:48'),(9,'Kavitha a/p Subramaniam','+60 11-234 5678','kavitha.s@example.com','2026-11-01 13:35:48'),(10,'Nurul Hidayah binti Ahmad','+60 19-012 3456','nurul.hidayah@example.com','2026-11-01 13:35:48'),(21,'Ahmad Kamil','+60 11-2345 6789',NULL,'2026-11-01 15:32:25');
/*!40000 ALTER TABLE `patients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reminders`
--

DROP TABLE IF EXISTS `reminders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reminders` (
  `reminder_id` int unsigned NOT NULL AUTO_INCREMENT,
  `appointment_id` int unsigned NOT NULL,
  `patient_id` int unsigned NOT NULL,
  `message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Pending','Sent') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pending',
  `sent_at` datetime DEFAULT NULL,
  `lang` enum('bm','en') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'bm',
  `is_customized` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`reminder_id`),
  KEY `reminders_appointment_id_foreign` (`appointment_id`),
  KEY `reminders_patient_id_foreign` (`patient_id`),
  KEY `idx_reminder_status` (`status`),
  CONSTRAINT `reminders_appointment_id_foreign` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`appointment_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `reminders_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`patient_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reminders`
--

LOCK TABLES `reminders` WRITE;
/*!40000 ALTER TABLE `reminders` DISABLE KEYS */;
INSERT INTO `reminders` VALUES (1,7,1,'Peringatan Temujanji: Aina Sofea Abdullah di Klinik Pergigian Sofea Taman Tas pada Isnin, 02 Nov 2026 jam 09:00 AM (Teeth Whitening) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Sent','2026-11-08 21:44:44','bm',0,'2026-11-01 13:35:48'),(2,8,7,'Peringatan Temujanji: Siti Khadijah binti Rahman di Klinik Pergigian Sofea Taman Tas pada Isnin, 02 Nov 2026 jam 10:30 AM (Scaling & Polishing) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Sent','2026-11-01 20:20:00','bm',0,'2026-11-01 13:35:48'),(3,9,8,'Appointment Reminder: Chong Wei Lun at Klinik Pergigian Sofea Taman Tas on Monday, 02 Nov 2026 at 02:00 PM (Minor Oral Surgery) with Dr. Faizal bin Azman. Please reply Y to confirm.','Pending',NULL,'en',0,'2026-11-01 13:35:48'),(4,10,9,'Peringatan Temujanji: Kavitha a/p Subramaniam di Klinik Pergigian Sofea Taman Tas pada Isnin, 02 Nov 2026 jam 03:30 PM (Veneers) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-01 13:35:48'),(5,11,10,'Peringatan Temujanji: Nurul Hidayah binti Ahmad di Klinik Pergigian Sofea Taman Tas pada Rabu, 04 Nov 2026 jam 09:30 AM (Dental Fillings) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-01 13:35:48'),(6,12,2,'Peringatan Temujanji: Tan Wei Ming di Klinik Pergigian Sofea Taman Tas pada Khamis, 05 Nov 2026 jam 11:00 AM (Scaling & Polishing) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-01 13:35:48');
/*!40000 ALTER TABLE `reminders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `treatments`
--

DROP TABLE IF EXISTS `treatments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `treatments` (
  `treatment_id` int unsigned NOT NULL AUTO_INCREMENT,
  `treatment_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration_minutes` int NOT NULL DEFAULT '30',
  PRIMARY KEY (`treatment_id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `treatments`
--

LOCK TABLES `treatments` WRITE;
/*!40000 ALTER TABLE `treatments` DISABLE KEYS */;
INSERT INTO `treatments` VALUES (1,'Check-up & Consultation',30),(2,'Scaling & Polishing',30),(3,'Dental Fillings',30),(4,'Tooth Extraction',30),(5,'Teeth Whitening',60),(6,'Minor Oral Surgery (MOS)',60),(7,'Crowns & Dental Bridges',60),(8,'Veneers',60),(9,'Braces Consultation & Treatment',45);
/*!40000 ALTER TABLE `treatments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','dentist') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `dentist_id` int unsigned DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `users_username_unique` (`username`),
  KEY `users_dentist_id_foreign` (`dentist_id`),
  CONSTRAINT `users_dentist_id_foreign` FOREIGN KEY (`dentist_id`) REFERENCES `dentists` (`dentist_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','$2y$10$XnSadGKpmsQdz4uLAIZOIurqWDbtUngEnD5CXbHXUE24XAw65thKW','admin',NULL,1,'2026-11-01 13:35:48'),(2,'drzarul','$2y$10$3QkRqwpUMYxMgwZ.MiaZiu6Umb1upwr1ZY339ULZhPWopO9aOiXk2','dentist',1,1,'2026-11-01 13:35:48'),(3,'drfaizal','$2y$10$H8nWRn25T3ugBDa0L/gjLOzMkMQ19gj9mZvZW8fSOuXlrXXhDNm2C','dentist',2,1,'2026-11-01 13:35:48');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed
-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: kpstt_db
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed
