import { pgTable, text, boolean, integer, doublePrecision, index, uniqueIndex } from 'drizzle-orm/pg-core';

// 1. Users Table (Students, Tutors, and Admins / Subadmins)
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  role: text('role').notNull(), // 'student', 'tutor', 'admin'
  name: text('name').notNull(),
  fullName: text('full_name'),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash'),
  avatarUrl: text('avatar_url').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at'),
  suspended: boolean('suspended').default(false),
  verified: boolean('verified').default(false),
  bio: text('bio'),
  hourlyRate: integer('hourly_rate'),
  rating: doublePrecision('rating'),
  reviewCount: integer('review_count'),
  subjects: text('subjects'), // JSON stringified array e.g. ["Math", "Physics"]
  country: text('country'),
  location: text('location'),
  phoneNumber: text('phone_number'),
  education: text('education'),
  experience: text('experience'),
  subjectExpertise: text('subject_expertise'), // JSON stringified array
  availability: text('availability'),
  canMeet: text('can_meet'),
  hobbies: text('hobbies'),
  isApproved: boolean('is_approved').default(true),
  status: text('status').default('active'),
  availableSlots: text('available_slots'), // JSON stringified array
  searchableKeywords: text('searchable_keywords'),
  permissions: text('permissions'), // JSON stringified array e.g. ["blog","chats"]
  isActive: boolean('is_active').notNull().default(true),
  roleLabel: text('role_label'),
}, (table) => [
  index('idx_users_role').on(table.role),
  index('idx_users_created_at').on(table.createdAt),
  index('idx_users_country').on(table.country),
  index('idx_users_status').on(table.status),
  index('idx_users_is_active').on(table.isActive),
]);

// 2. Orders Table (Assignments & Tutoring Requests)
export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  studentId: text('student_id').notNull().references(() => users.id),
  tutorId: text('tutor_id').references(() => users.id),
  title: text('title').notNull(),
  subject: text('subject').notNull(),
  academicLevel: text('academic_level'),
  deadline: text('deadline').notNull(),
  pages: integer('pages').default(1),
  wordCount: integer('word_count').default(250),
  referenceStyle: text('reference_style'),
  sourcesCount: integer('sources_count').default(0),
  instructions: text('instructions'),
  fileUrls: text('file_urls'), // JSON stringified array
  fileNames: text('file_names'), // JSON stringified array
  budget: doublePrecision('budget'),
  quoteAmount: doublePrecision('quote_amount'),
  status: text('status').notNull().default('Pending Tutor Assignment'),
  escrowStatus: text('escrow_status').default('pending'), // 'pending' | 'escrow' | 'released' | 'refunded'
  progressPercent: integer('progress_percent').default(0),
  tutorWorkFileUrl: text('tutor_work_file_url'),
  tutorWorkFileName: text('tutor_work_file_name'),
  reviewed: boolean('reviewed').default(false),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at'),
}, (table) => [
  index('idx_orders_student_id').on(table.studentId),
  index('idx_orders_tutor_id').on(table.tutorId),
  index('idx_orders_status').on(table.status),
  index('idx_orders_created_at').on(table.createdAt),
]);

// 3. Inquiries Table (Get a Quote & WhatsApp Inquiries)
export const inquiries = pgTable('inquiries', {
  id: text('id').primaryKey(),
  studentName: text('student_name').notNull(),
  studentEmail: text('student_email').notNull(),
  whatsappNumber: text('whatsapp_number'),
  subject: text('subject').notNull(),
  academicLevel: text('academic_level'),
  deadline: text('deadline'),
  query: text('query').notNull(),
  status: text('status').notNull().default('new'), // 'new', 'in_review', 'quoted', 'converted', 'closed'
  createdAt: text('created_at').notNull(),
});

// 4. Chat Rooms Table (Multi-user and Direct Chat Rooms)
export const chatRooms = pgTable('chat_rooms', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  orderId: text('order_id').references(() => orders.id),
  type: text('type').notNull().default('direct'), // 'direct' | 'order' | 'support' | 'group'
  createdBy: text('created_by').notNull().references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('idx_chat_rooms_order_id').on(table.orderId),
  index('idx_chat_rooms_created_by').on(table.createdBy),
  index('idx_chat_rooms_updated_at').on(table.updatedAt),
]);

// 5. Chat Room Members Table (Membership and Permissions)
export const chatRoomMembers = pgTable('chat_room_members', {
  id: text('id').primaryKey(),
  roomId: text('room_id').notNull().references(() => chatRooms.id),
  userId: text('user_id').notNull().references(() => users.id),
  role: text('role').notNull().default('member'), // 'creator' | 'member' | 'tutor' | 'admin' | 'subadmin'
  joinedAt: text('joined_at').notNull(),
}, (table) => [
  index('idx_chat_room_members_room').on(table.roomId),
  index('idx_chat_room_members_user').on(table.userId),
]);

// 6. Messages Table (Real-time, Room, & Order Chats)
export const messages = pgTable('messages', {
  id: text('id').primaryKey(),
  chatId: text('chat_id').notNull(), // Preserved for existing data compatibility
  roomId: text('room_id').references(() => chatRooms.id),
  orderId: text('order_id').references(() => orders.id),
  senderId: text('sender_id').notNull().references(() => users.id),
  receiverId: text('receiver_id').references(() => users.id),
  content: text('content').notNull(),
  fileUrl: text('file_url'),
  fileName: text('file_name'),
  isSystem: boolean('is_system').default(false),
  read: boolean('read').default(false),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at'),
}, (table) => [
  index('idx_messages_room_id').on(table.roomId),
  index('idx_messages_sender_id').on(table.senderId),
  index('idx_messages_receiver_id').on(table.receiverId),
  index('idx_messages_chat_id').on(table.chatId),
  index('idx_messages_created_at').on(table.createdAt),
  index('idx_messages_room_created').on(table.roomId, table.createdAt),
  index('idx_messages_chat_created').on(table.chatId, table.createdAt),
]);

// 5. Quotes Table (Tutor / Admin Quotes for Orders & Inquiries)
export const quotes = pgTable('quotes', {
  id: text('id').primaryKey(),
  chatId: text('chat_id'),
  orderId: text('order_id'),
  inquiryId: text('inquiry_id'),
  tutorId: text('tutor_id').references(() => users.id),
  amount: doublePrecision('amount').notNull(),
  currency: text('currency').default('USD'),
  estimatedHours: integer('estimated_hours').default(1),
  serviceType: text('service_type'),
  deliveryTime: text('delivery_time'),
  scopeOfWork: text('scope_of_work'),
  advancePercentage: integer('advance_percentage').default(50),
  advanceAmount: doublePrecision('advance_amount'),
  balanceAmount: doublePrecision('balance_amount'),
  notes: text('notes'),
  status: text('status').notNull().default('pending'), // 'pending', 'accepted', 'declined'
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('idx_quotes_chat_id').on(table.chatId),
  index('idx_quotes_order_id').on(table.orderId),
  index('idx_quotes_tutor_id').on(table.tutorId),
  index('idx_quotes_created_at').on(table.createdAt),
]);

// 6. Audit Logs Table (Administrative & Security Activity Log)
export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  userName: text('user_name'),
  userRole: text('user_role'),
  action: text('action').notNull(),
  targetType: text('target_type'),
  targetId: text('target_id'),
  details: text('details'),
  ipAddress: text('ip_address'),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('idx_audit_logs_created_at').on(table.createdAt),
  index('idx_audit_logs_user_id').on(table.userId),
  index('idx_audit_logs_action').on(table.action),
]);

// 7. Blogs Table (Educational Blog Articles & Academic Guides — English + Native Language Hybrid)
export const blogs = pgTable('blogs', {
  id: text('id').primaryKey(),
  adminId: text('admin_id').notNull(),
  title: text('title').notNull(),
  seoTitle: text('seo_title'),
  slug: text('slug'),
  excerpt: text('excerpt'),
  content: text('content').notNull(),
  author: text('author'),
  image: text('image').notNull(),
  altText: text('alt_text'),
  category: text('category').notNull(),
  tags: text('tags').notNull(), // JSON stringified array of tags
  readTime: text('read_time'),
  featured: boolean('featured').default(false),
  status: text('status').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED'
  language: text('language').notNull().default('en'), // 'en' | 'de' | 'fr' | 'ar'
  translationGroupId: text('translation_group_id'),
  metaDescription: text('meta_description'),
  focusKeyword: text('focus_keyword'),
  shortTailKeywords: text('short_tail_keywords'),
  longTailKeywords: text('long_tail_keywords'),
  lsiKeywords: text('lsi_keywords'),
  nlpEntities: text('nlp_entities'),
  publishedAt: text('published_at').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at'),
}, (table) => [
  index('idx_blogs_published_at').on(table.publishedAt),
  index('idx_blogs_category').on(table.category),
  index('idx_blogs_slug').on(table.slug),
  index('idx_blogs_status').on(table.status),
  index('idx_blogs_language').on(table.language),
  index('idx_blogs_translation_group').on(table.translationGroupId),
]);

// 8. Tutors Table (Comprehensive Tutor Directory with Searchable Keywords and Zero Duplicates)
export const tutors = pgTable('tutors', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  tier: text('tier').notNull().default('Senior Tutor / Expert'),
  country: text('country').notNull().default('USA'),
  cityLocation: text('city_location').notNull(),
  rating: doublePrecision('rating').default(4.90),
  reviewsCount: integer('reviews_count').default(0),
  hourlyRate: doublePrecision('hourly_rate').notNull(),
  primarySubject: text('primary_subject').notNull(),
  subjectExpertise: text('subject_expertise').notNull(), // JSON string or text
  searchableKeywords: text('searchable_keywords').notNull(),
  education: text('education'),
  experienceSummary: text('experience_summary'),
  availability: text('availability'),
  canMeet: text('can_meet'),
  hobbies: text('hobbies'),
  verificationStatus: text('verification_status').default('Verified Degree & Background'),
  profileImageUrl: text('profile_image_url').notNull(),
  createdAt: text('created_at').notNull(),
}, (table) => [
  uniqueIndex('idx_tutors_unique_profile').on(table.name, table.primarySubject, table.cityLocation),
  index('idx_tutors_searchable_keywords').on(table.searchableKeywords),
  index('idx_tutors_name').on(table.name),
  index('idx_tutors_primary_subject').on(table.primarySubject),
  index('idx_tutors_city_location').on(table.cityLocation),
  index('idx_tutors_country').on(table.country),
  index('idx_tutors_hourly_rate').on(table.hourlyRate),
  index('idx_tutors_rating').on(table.rating),
]);

// 9. Password Reset Tokens Table (Stores SHA-256 hash only, never plaintext tokens)
export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  tokenHash: text('token_hash').notNull(),
  expiresAt: text('expires_at').notNull(),
  usedAt: text('used_at'),
  createdAt: text('created_at').notNull(),
}, (table) => [
  uniqueIndex('idx_password_reset_token_hash').on(table.tokenHash),
  index('idx_password_reset_user_id').on(table.userId),
]);

// 10. User Profiles Table (Student & Academic Details)
export const userProfiles = pgTable('user_profiles', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  role: text('role').notNull().default('student'),
  avatarUrl: text('avatar_url'),
  bio: text('bio'),
  country: text('country').default('US'),
  location: text('location'),
  phoneNumber: text('phone_number'),
  education: text('education'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  uniqueIndex('idx_user_profiles_user_id').on(table.userId),
  index('idx_user_profiles_email').on(table.email),
]);

// 11. User Sessions Table (Database Session Tracking)
export const userSessions = pgTable('user_sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  sessionTokenHash: text('session_token_hash'),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('idx_user_sessions_user_id').on(table.userId),
  index('idx_user_sessions_expires_at').on(table.expiresAt),
]);

// 12. Email Verification Tokens Table (Stores SHA-256 hash only, never plaintext tokens)
export const emailVerificationTokens = pgTable('email_verification_tokens', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  tokenHash: text('token_hash').notNull(),
  expiresAt: text('expires_at').notNull(),
  usedAt: text('used_at'),
  createdAt: text('created_at').notNull(),
}, (table) => [
  uniqueIndex('idx_email_verification_token_hash').on(table.tokenHash),
  index('idx_email_verification_user_id').on(table.userId),
  index('idx_email_verification_email').on(table.email),
]);

// 13. Notifications Table (Persistent In-App Alerts)
export const notifications = pgTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type').notNull().default('webapp'),
  sentBy: text('sent_by').notNull().default('System'),
  read: boolean('read').notNull().default(false),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('idx_notifications_user_id').on(table.userId),
  index('idx_notifications_created_at').on(table.createdAt),
  index('idx_notifications_user_read').on(table.userId, table.read),
]);

// 14. Service Section Assets Table (Stores transparent PNG illustrations for all service sections)
export const serviceSectionAssets = pgTable('service_section_assets', {
  id: text('id').primaryKey(),
  sectionKey: text('section_key').notNull(), // 'hero' | 'challenges' | 'process' | 'integrity' | 'packages' | 'final_cta'
  title: text('title').notNull(),
  altText: text('alt_text').notNull(),
  filePath: text('file_path').notNull(),
  mimeType: text('mime_type').notNull().default('image/png'),
  width: integer('width'),
  height: integer('height'),
  fileSizeBytes: integer('file_size_bytes'),
  imageDataBase64: text('image_data_base64').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  uniqueIndex('idx_service_section_assets_section_key').on(table.sectionKey),
]);

// 15. Blog Keyword Queue Table (RankYak-Style Multi-Language Auto-Blogging Pipeline)
export const blogKeywordQueue = pgTable('blog_keyword_queue', {
  id: text('id').primaryKey(),
  focusKeyword: text('focus_keyword').notNull(),
  shortTail: text('short_tail'),
  longTail: text('long_tail'), // comma-separated long-tail keywords
  semanticLsi: text('semantic_lsi'), // NLP / LSI semantic terms
  clusterName: text('cluster_name'), // e.g. "University of Phoenix", "Ireland Exams", "Germany DACH"
  language: text('language').notNull().default('en'), // 'en' | 'de' | 'fr' | 'ar' | 'es' | 'it' | 'pt' | 'ga'
  targetCountry: text('target_country'), // e.g. "Ireland", "Spain", "Germany", "UAE / Saudi Arabia"
  targetServiceUrl: text('target_service_url'), // e.g. "/myuniversity" or service/tool page
  priority: integer('priority').notNull().default(0),
  status: text('status').notNull().default('PENDING'), // 'PENDING' | 'GENERATING' | 'PUBLISHED' | 'DRAFT_READY' | 'FAILED'
  blogPostId: text('blog_post_id'),
  imagePrompt: text('image_prompt'),
  errorLog: text('error_log'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  uniqueIndex('idx_blog_keyword_queue_focus_keyword').on(table.focusKeyword),
  index('idx_blog_keyword_queue_status_priority').on(table.status, table.priority),
  index('idx_blog_keyword_queue_language').on(table.language),
  index('idx_blog_keyword_queue_created_at').on(table.createdAt),
]);

// 16. Auto-Blog Settings Table (Global Mode, Daily Post Limit & Editorial/Linking Rules)
export const autoBlogSettings = pgTable('auto_blog_settings', {
  id: text('id').primaryKey(), // singleton row 'default'
  autoBlogMode: text('auto_blog_mode').notNull().default('PUBLISHED'), // 'DRAFT' | 'PUBLISHED'
  dailyPostLimit: integer('daily_post_limit').notNull().default(3),
  editorialRules: text('editorial_rules'), // JSON stringified AutoBlogEditorialRules
  updatedAt: text('updated_at').notNull(),
});

// 17. First-Party Daily Aggregated Page View Analytics (Privacy-Friendly, No PII/Cookies)
export const pageViewDaily = pgTable('page_view_daily', {
  id: text('id').primaryKey(), // `${dateKey}::${path}`
  dateKey: text('date_key').notNull(), // YYYY-MM-DD (UTC)
  path: text('path').notNull(), // Clean normalized public route path, e.g. /blog/slug or /services/assignment-guidance
  section: text('section').notNull().default('Landing'), // Blog | Service | SEO Guide | Tool | University | Country | Tutor | Landing | Legal
  language: text('language').notNull().default('en'), // en | de | fr | ar | es | it | pt | ga
  views: integer('views').notNull().default(0),
  mobileViews: integer('mobile_views').notNull().default(0),
  desktopViews: integer('desktop_views').notNull().default(0),
  totalDurationSeconds: integer('total_duration_seconds').notNull().default(0),
  durationSessions: integer('duration_sessions').notNull().default(0),
  maxDurationSeconds: integer('max_duration_seconds').notNull().default(0),
  lastVisitedAt: text('last_visited_at').notNull(),
}, (table) => [
  index('idx_page_view_daily_date_key').on(table.dateKey),
  index('idx_page_view_daily_path').on(table.path),
  index('idx_page_view_daily_section').on(table.section),
  index('idx_page_view_daily_language').on(table.language),
]);

// 18. First-Party Daily Aggregated Referrer Sources (No PII)
export const pageReferrerDaily = pgTable('page_referrer_daily', {
  id: text('id').primaryKey(), // `${dateKey}::${source}`
  dateKey: text('date_key').notNull(), // YYYY-MM-DD (UTC)
  source: text('source').notNull(), // e.g. Google Search, Direct, WordPress, Blogger, Hashnode, Dev.to, Pinterest
  views: integer('views').notNull().default(0),
  lastVisitedAt: text('last_visited_at').notNull(),
}, (table) => [
  index('idx_page_referrer_daily_date_key').on(table.dateKey),
  index('idx_page_referrer_daily_source').on(table.source),
]);

// 19. First-Party Daily Aggregated Visitor Locations (Country & City, No Raw IPs / No PII)
export const pageLocationDaily = pgTable('page_location_daily', {
  id: text('id').primaryKey(), // `${dateKey}::${countryCode}::${cityKey}`
  dateKey: text('date_key').notNull(), // YYYY-MM-DD (UTC)
  countryCode: text('country_code').notNull().default('ZZ'), // 2-letter ISO code or 'ZZ' for Unknown
  countryName: text('country_name').notNull().default('Unknown'),
  city: text('city').notNull().default(''),
  views: integer('views').notNull().default(0),
  landingViews: integer('landing_views').notNull().default(0),
  totalDurationSeconds: integer('total_duration_seconds').notNull().default(0),
  durationSessions: integer('duration_sessions').notNull().default(0),
  lastVisitedAt: text('last_visited_at').notNull(),
}, (table) => [
  index('idx_page_location_daily_date_key').on(table.dateKey),
  index('idx_page_location_daily_country_code').on(table.countryCode),
]);


