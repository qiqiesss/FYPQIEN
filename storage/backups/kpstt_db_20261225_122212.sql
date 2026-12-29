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
-- Current Database: `kpstt_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `kpstt_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `kpstt_db`;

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
  `created_by` int unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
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
INSERT INTO `appointments` VALUES (1,1,1,2,'2026-10-28','09:00:00','09:30:00','Completed','Subgingival calculus thoroughly removed around anterior region. Patient advised on using soft bristle brush.',1,'2026-11-01 13:35:48'),(2,2,1,3,'2026-10-29','10:30:00','11:00:00','Completed','Class I composite restoration placed on tooth 36 occlusal. Etched, bonded, cured, and occlusion adjusted.',1,'2026-11-01 13:35:48'),(3,3,2,4,'2026-10-30','14:00:00','14:30:00','Completed','Simple extraction of mobile tooth 48. Hemostasis achieved.',1,'2026-11-01 13:35:48'),(4,4,1,2,'2026-11-01','09:30:00','10:00:00','Completed','Supragingival scaling completed without complications.',1,'2026-11-01 13:35:48'),(5,5,1,1,'2026-11-01','10:30:00','11:00:00','In Progress','Patient presented with intermittent pain on upper right quadrant. Periapical X-ray taken.',1,'2026-11-01 13:35:48'),(6,6,2,9,'2026-11-01','11:00:00','11:45:00','Canceled','Patient notified clinic to cancel appointment due to medical emergency.',1,'2026-11-01 13:35:48'),(7,1,1,5,'2026-11-02','09:00:00','10:00:00','Completed',NULL,1,'2026-11-01 13:35:48'),(8,7,1,2,'2026-11-02','10:30:00','11:00:00','No-Show',NULL,1,'2026-11-01 13:35:48'),(9,8,2,6,'2026-11-02','14:00:00','15:00:00','No-Show',NULL,1,'2026-11-01 13:35:48'),(10,9,1,8,'2026-11-02','15:30:00','16:30:00','No-Show',NULL,1,'2026-11-01 13:35:48'),(11,10,1,3,'2026-11-04','09:30:00','10:00:00','No-Show',NULL,1,'2026-11-01 13:35:48'),(12,2,1,2,'2026-11-05','11:00:00','11:30:00','No-Show',NULL,1,'2026-11-01 13:35:48'),(13,3,2,1,'2026-11-06','14:30:00','15:00:00','No-Show',NULL,1,'2026-11-01 13:35:48'),(19,16,1,2,'2026-11-05','10:00:00','10:30:00','No-Show','Testing true MVC persistence',1,'2026-11-01 14:33:05'),(20,17,1,1,'2026-11-06','09:30:00','10:00:00','In Progress','Clinical evaluation complete. Prescribed analgesics.',1,'2026-11-01 14:46:47'),(22,19,1,1,'2026-11-04','10:30:00','11:00:00','No-Show',NULL,1,'2026-11-01 15:01:37'),(23,20,1,1,'2026-11-04','10:00:00','10:30:00','Completed',NULL,1,'2026-11-01 15:02:17'),(25,22,2,1,'2026-11-04','11:00:00','11:30:00','No-Show',NULL,1,'2026-11-01 15:41:23'),(26,5,1,1,'2026-10-31','10:00:00','10:30:00','Canceled','Patient called to cancel appointment due to work emergency.',1,'2026-11-02 14:24:14'),(27,2,1,3,'2026-11-02','11:00:00','11:30:00','Completed','Composite restoration on tooth 16 completed without pain.',1,'2026-11-02 14:47:03'),(28,10,1,4,'2026-11-02','12:00:00','12:30:00','No-Show','Suture removal post tooth extraction.',1,'2026-11-02 14:47:03'),(29,4,1,1,'2026-11-02','16:30:00','17:00:00','Canceled','Patient called to reschedule due to traffic.',1,'2026-11-02 14:47:03'),(30,23,1,1,'2026-11-03','09:00:00','09:30:00','No-Show',NULL,1,'2026-11-02 14:50:14'),(31,24,2,2,'2026-11-09','09:00:00','09:30:00','No-Show','mm',1,'2026-11-07 15:27:45');
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
INSERT INTO `cache` VALUES ('kpstt.dentists.all','O:39:\"Illuminate\\Database\\Eloquent\\Collection\":2:{s:8:\"\0*\0items\";a:2:{i:0;O:18:\"App\\Models\\Dentist\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:8:\"dentists\";s:13:\"\0*\0primaryKey\";s:10:\"dentist_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:9:{s:10:\"dentist_id\";i:1;s:9:\"full_name\";s:16:\"Dr. Zarul Ikhwan\";s:14:\"specialisation\";s:22:\"Orthodontics & General\";s:5:\"phone\";s:15:\"+60 19-876 5432\";s:5:\"email\";s:18:\"dr.zarul@kpstt.com\";s:10:\"photo_path\";s:26:\"assets/img/dentist-zar.jpg\";s:15:\"apc_expiry_date\";s:10:\"2026-12-31\";s:10:\"apc_status\";s:5:\"valid\";s:10:\"created_at\";s:19:\"2026-11-01 21:35:48\";}s:11:\"\0*\0original\";a:9:{s:10:\"dentist_id\";i:1;s:9:\"full_name\";s:16:\"Dr. Zarul Ikhwan\";s:14:\"specialisation\";s:22:\"Orthodontics & General\";s:5:\"phone\";s:15:\"+60 19-876 5432\";s:5:\"email\";s:18:\"dr.zarul@kpstt.com\";s:10:\"photo_path\";s:26:\"assets/img/dentist-zar.jpg\";s:15:\"apc_expiry_date\";s:10:\"2026-12-31\";s:10:\"apc_status\";s:5:\"valid\";s:10:\"created_at\";s:19:\"2026-11-01 21:35:48\";}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:1:{s:15:\"apc_expiry_date\";s:10:\"date:Y-m-d\";}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:7:{i:0;s:9:\"full_name\";i:1;s:14:\"specialisation\";i:2;s:5:\"phone\";i:3;s:5:\"email\";i:4;s:10:\"photo_path\";i:5;s:15:\"apc_expiry_date\";i:6;s:10:\"apc_status\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}i:1;O:18:\"App\\Models\\Dentist\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:8:\"dentists\";s:13:\"\0*\0primaryKey\";s:10:\"dentist_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:9:{s:10:\"dentist_id\";i:2;s:9:\"full_name\";s:20:\"Dr. Faizal bin Azman\";s:14:\"specialisation\";s:23:\"Oral Surgery & Implants\";s:5:\"phone\";s:15:\"+60 17-654 3210\";s:5:\"email\";s:19:\"dr.faizal@kpstt.com\";s:10:\"photo_path\";s:29:\"assets/img/dentist-faizal.jpg\";s:15:\"apc_expiry_date\";s:10:\"2026-11-20\";s:10:\"apc_status\";s:8:\"expiring\";s:10:\"created_at\";s:19:\"2026-11-01 21:35:48\";}s:11:\"\0*\0original\";a:9:{s:10:\"dentist_id\";i:2;s:9:\"full_name\";s:20:\"Dr. Faizal bin Azman\";s:14:\"specialisation\";s:23:\"Oral Surgery & Implants\";s:5:\"phone\";s:15:\"+60 17-654 3210\";s:5:\"email\";s:19:\"dr.faizal@kpstt.com\";s:10:\"photo_path\";s:29:\"assets/img/dentist-faizal.jpg\";s:15:\"apc_expiry_date\";s:10:\"2026-11-20\";s:10:\"apc_status\";s:8:\"expiring\";s:10:\"created_at\";s:19:\"2026-11-01 21:35:48\";}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:1:{s:15:\"apc_expiry_date\";s:10:\"date:Y-m-d\";}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:7:{i:0;s:9:\"full_name\";i:1;s:14:\"specialisation\";i:2;s:5:\"phone\";i:3;s:5:\"email\";i:4;s:10:\"photo_path\";i:5;s:15:\"apc_expiry_date\";i:6;s:10:\"apc_status\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}}s:28:\"\0*\0escapeWhenCastingToString\";b:0;}',1794450602),('kpstt.settings.map','O:29:\"Illuminate\\Support\\Collection\":2:{s:8:\"\0*\0items\";a:6:{s:16:\"clinic_open_time\";s:5:\"09:00\";s:17:\"clinic_close_time\";s:5:\"17:00\";s:11:\"break_start\";s:5:\"13:00\";s:9:\"break_end\";s:5:\"14:00\";s:20:\"phone_buffer_minutes\";s:2:\"60\";s:21:\"slot_interval_minutes\";s:2:\"30\";}s:28:\"\0*\0escapeWhenCastingToString\";b:0;}',1794533402),('kpstt.treatments.all','O:39:\"Illuminate\\Database\\Eloquent\\Collection\":2:{s:8:\"\0*\0items\";a:9:{i:0;O:20:\"App\\Models\\Treatment\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:10:\"treatments\";s:13:\"\0*\0primaryKey\";s:12:\"treatment_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:3:{s:12:\"treatment_id\";i:1;s:14:\"treatment_name\";s:23:\"Check-up & Consultation\";s:16:\"duration_minutes\";i:30;}s:11:\"\0*\0original\";a:3:{s:12:\"treatment_id\";i:1;s:14:\"treatment_name\";s:23:\"Check-up & Consultation\";s:16:\"duration_minutes\";i:30;}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:0:{}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:2:{i:0;s:14:\"treatment_name\";i:1;s:16:\"duration_minutes\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}i:1;O:20:\"App\\Models\\Treatment\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:10:\"treatments\";s:13:\"\0*\0primaryKey\";s:12:\"treatment_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:3:{s:12:\"treatment_id\";i:2;s:14:\"treatment_name\";s:19:\"Scaling & Polishing\";s:16:\"duration_minutes\";i:30;}s:11:\"\0*\0original\";a:3:{s:12:\"treatment_id\";i:2;s:14:\"treatment_name\";s:19:\"Scaling & Polishing\";s:16:\"duration_minutes\";i:30;}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:0:{}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:2:{i:0;s:14:\"treatment_name\";i:1;s:16:\"duration_minutes\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}i:2;O:20:\"App\\Models\\Treatment\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:10:\"treatments\";s:13:\"\0*\0primaryKey\";s:12:\"treatment_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:3:{s:12:\"treatment_id\";i:3;s:14:\"treatment_name\";s:15:\"Dental Fillings\";s:16:\"duration_minutes\";i:30;}s:11:\"\0*\0original\";a:3:{s:12:\"treatment_id\";i:3;s:14:\"treatment_name\";s:15:\"Dental Fillings\";s:16:\"duration_minutes\";i:30;}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:0:{}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:2:{i:0;s:14:\"treatment_name\";i:1;s:16:\"duration_minutes\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}i:3;O:20:\"App\\Models\\Treatment\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:10:\"treatments\";s:13:\"\0*\0primaryKey\";s:12:\"treatment_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:3:{s:12:\"treatment_id\";i:4;s:14:\"treatment_name\";s:16:\"Tooth Extraction\";s:16:\"duration_minutes\";i:30;}s:11:\"\0*\0original\";a:3:{s:12:\"treatment_id\";i:4;s:14:\"treatment_name\";s:16:\"Tooth Extraction\";s:16:\"duration_minutes\";i:30;}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:0:{}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:2:{i:0;s:14:\"treatment_name\";i:1;s:16:\"duration_minutes\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}i:4;O:20:\"App\\Models\\Treatment\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:10:\"treatments\";s:13:\"\0*\0primaryKey\";s:12:\"treatment_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:3:{s:12:\"treatment_id\";i:5;s:14:\"treatment_name\";s:15:\"Teeth Whitening\";s:16:\"duration_minutes\";i:60;}s:11:\"\0*\0original\";a:3:{s:12:\"treatment_id\";i:5;s:14:\"treatment_name\";s:15:\"Teeth Whitening\";s:16:\"duration_minutes\";i:60;}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:0:{}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:2:{i:0;s:14:\"treatment_name\";i:1;s:16:\"duration_minutes\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}i:5;O:20:\"App\\Models\\Treatment\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:10:\"treatments\";s:13:\"\0*\0primaryKey\";s:12:\"treatment_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:3:{s:12:\"treatment_id\";i:6;s:14:\"treatment_name\";s:24:\"Minor Oral Surgery (MOS)\";s:16:\"duration_minutes\";i:60;}s:11:\"\0*\0original\";a:3:{s:12:\"treatment_id\";i:6;s:14:\"treatment_name\";s:24:\"Minor Oral Surgery (MOS)\";s:16:\"duration_minutes\";i:60;}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:0:{}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:2:{i:0;s:14:\"treatment_name\";i:1;s:16:\"duration_minutes\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}i:6;O:20:\"App\\Models\\Treatment\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:10:\"treatments\";s:13:\"\0*\0primaryKey\";s:12:\"treatment_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:3:{s:12:\"treatment_id\";i:7;s:14:\"treatment_name\";s:23:\"Crowns & Dental Bridges\";s:16:\"duration_minutes\";i:60;}s:11:\"\0*\0original\";a:3:{s:12:\"treatment_id\";i:7;s:14:\"treatment_name\";s:23:\"Crowns & Dental Bridges\";s:16:\"duration_minutes\";i:60;}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:0:{}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:2:{i:0;s:14:\"treatment_name\";i:1;s:16:\"duration_minutes\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}i:7;O:20:\"App\\Models\\Treatment\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:10:\"treatments\";s:13:\"\0*\0primaryKey\";s:12:\"treatment_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:3:{s:12:\"treatment_id\";i:8;s:14:\"treatment_name\";s:7:\"Veneers\";s:16:\"duration_minutes\";i:60;}s:11:\"\0*\0original\";a:3:{s:12:\"treatment_id\";i:8;s:14:\"treatment_name\";s:7:\"Veneers\";s:16:\"duration_minutes\";i:60;}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:0:{}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:2:{i:0;s:14:\"treatment_name\";i:1;s:16:\"duration_minutes\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}i:8;O:20:\"App\\Models\\Treatment\":33:{s:13:\"\0*\0connection\";s:5:\"mysql\";s:8:\"\0*\0table\";s:10:\"treatments\";s:13:\"\0*\0primaryKey\";s:12:\"treatment_id\";s:10:\"\0*\0keyType\";s:3:\"int\";s:12:\"incrementing\";b:1;s:7:\"\0*\0with\";a:0:{}s:12:\"\0*\0withCount\";a:0:{}s:19:\"preventsLazyLoading\";b:0;s:10:\"\0*\0perPage\";i:15;s:6:\"exists\";b:1;s:18:\"wasRecentlyCreated\";b:0;s:28:\"\0*\0escapeWhenCastingToString\";b:0;s:13:\"\0*\0attributes\";a:3:{s:12:\"treatment_id\";i:9;s:14:\"treatment_name\";s:31:\"Braces Consultation & Treatment\";s:16:\"duration_minutes\";i:45;}s:11:\"\0*\0original\";a:3:{s:12:\"treatment_id\";i:9;s:14:\"treatment_name\";s:31:\"Braces Consultation & Treatment\";s:16:\"duration_minutes\";i:45;}s:10:\"\0*\0changes\";a:0:{}s:11:\"\0*\0previous\";a:0:{}s:8:\"\0*\0casts\";a:0:{}s:17:\"\0*\0classCastCache\";a:0:{}s:21:\"\0*\0attributeCastCache\";a:0:{}s:13:\"\0*\0dateFormat\";N;s:10:\"\0*\0appends\";a:0:{}s:19:\"\0*\0dispatchesEvents\";a:0:{}s:14:\"\0*\0observables\";a:0:{}s:12:\"\0*\0relations\";a:0:{}s:10:\"\0*\0touches\";a:0:{}s:27:\"\0*\0relationAutoloadCallback\";N;s:26:\"\0*\0relationAutoloadContext\";N;s:10:\"timestamps\";b:0;s:13:\"usesUniqueIds\";b:0;s:9:\"\0*\0hidden\";a:0:{}s:10:\"\0*\0visible\";a:0:{}s:11:\"\0*\0fillable\";a:2:{i:0;s:14:\"treatment_name\";i:1;s:16:\"duration_minutes\";}s:10:\"\0*\0guarded\";a:1:{i:0;s:1:\"*\";}}}s:28:\"\0*\0escapeWhenCastingToString\";b:0;}',1794533402);
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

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

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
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
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `photo_path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `apc_expiry_date` date DEFAULT NULL,
  `apc_status` enum('valid','expiring','expired') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'valid',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`dentist_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dentists`
--

LOCK TABLES `dentists` WRITE;
/*!40000 ALTER TABLE `dentists` DISABLE KEYS */;
INSERT INTO `dentists` VALUES (1,'Dr. Zarul Ikhwan','Orthodontics & General','+60 19-876 5432','dr.zarul@kpstt.com','assets/img/dentist-zar.jpg','2026-12-31','valid','2026-11-01 13:35:48'),(2,'Dr. Faizal bin Azman','Oral Surgery & Implants','+60 17-654 3210','dr.faizal@kpstt.com','assets/img/dentist-faizal.jpg','2026-11-20','expiring','2026-11-01 13:35:48');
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
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'2026_11_01_000001_create_dentists_table',1),(2,'2026_11_01_000002_create_users_table',1),(3,'2026_11_01_000003_create_patients_table',1),(4,'2026_11_01_000004_create_treatments_table',1),(5,'2026_11_01_000005_create_appointments_table',1),(6,'2026_11_01_000006_create_reminders_table',1),(7,'2026_11_01_000007_create_dentist_leave_table',1),(8,'2026_11_01_000008_create_clinic_settings_table',1),(9,'2026_11_04_202222_create_sessions_table',2),(10,'2026_11_04_202223_create_cache_table',2),(11,'2026_11_04_202224_add_performance_indexes_to_tables',2);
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
INSERT INTO `patients` VALUES (1,'Aina Sofea Abdullah','+60 12-345 6789','aina.sofea@example.com','2026-11-01 13:35:48'),(2,'Tan Wei Ming','+60 16-789 0123','weiming.tan@example.com','2026-11-01 13:35:48'),(3,'Priya a/p Mohan','+60 17-345 6789','priya.mohan@example.com','2026-11-01 13:35:48'),(4,'Muhammad Faiz bin Harun','+60 13-456 7890','faiz.harun@example.com','2026-11-01 13:35:48'),(5,'Lee Siew Lan','+60 19-331 4482','siewlan.lee@example.com','2026-11-01 13:35:48'),(6,'Suresh a/l Krishnan','+60 14-567 8901','suresh.k@example.com','2026-11-01 13:35:48'),(7,'Siti Khadijah binti Rahman','+60 18-901 2345','khadijah.rahman@example.com','2026-11-01 13:35:48'),(8,'Chong Wei Lun','+60 12-881 2938','weilun.chong@example.com','2026-11-01 13:35:48'),(9,'Kavitha a/p Subramaniam','+60 11-234 5678','kavitha.s@example.com','2026-11-01 13:35:48'),(10,'Nurul Hidayah binti Ahmad','+60 19-012 3456','nurul.hidayah@example.com','2026-11-01 13:35:48'),(16,'Test MVC Patient','+60 12-999 8888',NULL,'2026-11-01 14:31:50'),(17,'Nur Aisyah Test','+60 19-888 7777',NULL,'2026-11-01 14:46:47'),(19,'hasnul','999',NULL,'2026-11-01 15:01:10'),(20,'ff','88',NULL,'2026-11-01 15:02:17'),(21,'Ahmad Kamil','+60 11-2345 6789',NULL,'2026-11-01 15:32:25'),(22,'qien','999999',NULL,'2026-11-01 15:41:23'),(23,'ashikin','0142174855',NULL,'2026-11-02 14:50:14'),(24,'jj','99',NULL,'2026-11-07 15:27:45');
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
INSERT INTO `reminders` VALUES (1,7,1,'Peringatan Temujanji: Aina Sofea Abdullah di Klinik Pergigian Sofea Taman Tas pada Isnin, 02 Nov 2026 jam 09:00 AM (Teeth Whitening) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Sent','2026-11-08 21:44:44','bm',0,'2026-11-01 13:35:48'),(2,8,7,'Peringatan Temujanji: Siti Khadijah binti Rahman di Klinik Pergigian Sofea Taman Tas pada Isnin, 02 Nov 2026 jam 10:30 AM (Scaling & Polishing) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Sent','2026-11-01 20:20:00','bm',0,'2026-11-01 13:35:48'),(3,9,8,'Appointment Reminder: Chong Wei Lun at Klinik Pergigian Sofea Taman Tas on Monday, 02 Nov 2026 at 02:00 PM (Minor Oral Surgery) with Dr. Faizal bin Azman. Please reply Y to confirm.','Pending',NULL,'en',0,'2026-11-01 13:35:48'),(4,10,9,'Peringatan Temujanji: Kavitha a/p Subramaniam di Klinik Pergigian Sofea Taman Tas pada Isnin, 02 Nov 2026 jam 03:30 PM (Veneers) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-01 13:35:48'),(5,11,10,'Peringatan Temujanji: Nurul Hidayah binti Ahmad di Klinik Pergigian Sofea Taman Tas pada Rabu, 04 Nov 2026 jam 09:30 AM (Dental Fillings) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-01 13:35:48'),(6,12,2,'Peringatan Temujanji: Tan Wei Ming di Klinik Pergigian Sofea Taman Tas pada Khamis, 05 Nov 2026 jam 11:00 AM (Scaling & Polishing) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-01 13:35:48'),(12,19,16,'Peringatan Temujanji: Test MVC Patient di Klinik Pergigian Sofea Taman Tas pada Thursday, 05 Nov 2026 jam 10:00 AM (Scaling & Polishing) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Sent','2026-11-03 00:03:41','bm',0,'2026-11-01 14:33:05'),(13,20,17,'Peringatan Temujanji: Nur Aisyah Test di Klinik Pergigian Sofea Taman Tas pada Friday, 06 Nov 2026 jam 09:30 AM (Check-up & Consultation) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Sent','2026-11-01 22:48:34','bm',0,'2026-11-01 14:46:47'),(15,22,19,'Peringatan Temujanji: hasnul di Klinik Pergigian Sofea Taman Tas pada Wednesday, 04 Nov 2026 jam 10:30 AM (Check-up & Consultation) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-01 15:01:37'),(16,23,20,'Peringatan Temujanji: ff di Klinik Pergigian Sofea Taman Tas pada Wednesday, 04 Nov 2026 jam 10:00 AM (Check-up & Consultation) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-01 15:02:17'),(18,25,22,'Peringatan Temujanji: qien di Klinik Pergigian Sofea Taman Tas pada Wednesday, 04 Nov 2026 jam 11:00 AM (Check-up & Consultation) bersama Dr. Faizal bin Azman. Sila balas Y untuk sahkan.','Sent','2026-11-03 00:03:22','bm',0,'2026-11-01 15:41:23'),(19,30,23,'Peringatan Temujanji: ashikin di Klinik Pergigian Sofea Taman Tas pada Tuesday, 03 Nov 2026 jam 09:00 AM (Check-up & Consultation) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-02 14:50:14'),(20,31,24,'Peringatan Temujanji: jj di Klinik Pergigian Sofea Taman Tas pada Monday, 09 Nov 2026 jam 09:00 AM (Scaling & Polishing) bersama Dr. Zarul Ikhwan. Sila balas Y untuk sahkan.','Pending',NULL,'bm',0,'2026-11-07 15:27:45');
/*!40000 ALTER TABLE `reminders` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('0AwBLRKZTJzeykXdMDoXHtcRvxkf1KdiHOnVcvDc',1,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36','YTo0OntzOjY6Il90b2tlbiI7czo0MDoiNk1oMlQ1eTZJSXFqU0Fuc3Q3ZFgyNjJQTmZuYkxyM0IyemlzVnZZeSI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MzU6Imh0dHA6Ly9meXBxaWVuLW1haW4udGVzdC9mcm9udC1kZXNrIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo1MDoibG9naW5fd2ViXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6MTt9',1794066921),('e9yzKcxoISHWAJcyxYHnsCifvgyEcied5A342V8c',1,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36','YTo0OntzOjY6Il90b2tlbiI7czo0MDoibmZaTWpGOEdEOG1iZVJCWFNPQ3NpWXQwSXQ1WDRsVTAwb3k0RGhYRCI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MzU6Imh0dHA6Ly9meXBxaWVuLW1haW4udGVzdC9mcm9udC1kZXNrIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo1MDoibG9naW5fd2ViXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6MTt9',1794145977),('icgyxTXcs7VWak5mQ0DqDVqh7RatRshl1HFHNhnO',2,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36','YTo0OntzOjY6Il90b2tlbiI7czo0MDoiSkNEODlFOFdFeE9ZWFJITzVtejczT3g5TExmTlZ5SWJWaE9yZ3I4MCI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6NDA6Imh0dHA6Ly9meXBxaWVuLW1haW4udGVzdC9kZW50aXN0LXByb2ZpbGUiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX1zOjUwOiJsb2dpbl93ZWJfNTliYTM2YWRkYzJiMmY5NDAxNTgwZjAxNGM3ZjU4ZWE0ZTMwOTg5ZCI7aToyO30=',1794243531),('nraYBjLy0jUqsL81UU25vgW1VF0x2t7QM1o28VOC',1,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36','YTo0OntzOjY6Il90b2tlbiI7czo0MDoib3ZocEtKbVBXYTlMeFNWdHBJNFk1UGcwanV0YWVhd0FPRFhLOHYwOCI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MzU6Imh0dHA6Ly9meXBxaWVuLW1haW4udGVzdC9mcm9udC1kZXNrIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo1MDoibG9naW5fd2ViXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6MTt9',1794447003);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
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

--
-- Dumping routines for database 'kpstt_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-25 12:22:13
