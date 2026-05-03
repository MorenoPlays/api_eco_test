CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  phone TEXT UNIQUE,
  password_hash TEXT,
  user_type user_type DEFAULT USER,
  status user_status DEFAULT ACTIVE,
  is_email_verified BOOLEAN DEFAULT FALSE,
  google_id TEXT UNIQUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_seen_at TIMESTAMP
);

CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE,
  display_name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  bio TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  location TEXT,
  birth_date TIMESTAMP,
  company_name TEXT,
  occupation TEXT,
  expertise TEXT[],
  followers_count INT DEFAULT 0,
  following_count INT DEFAULT 0,
  posts_count INT DEFAULT 0,
  ebooks_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE password_resets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE follows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id UUID,
  following_id UUID,
  created_at TIMESTAMP DEFAULT NOW(),
  `UNIQUE(follower_id,` following_id),
  FOREIGN KEY (follower_id) REFERENCES users(id),
  FOREIGN KEY (following_id) REFERENCES users(id)
);

CREATE TABLE friendships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID,
  target_id UUID,
  status friendship_status DEFAULT PENDING,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  `UNIQUE(requester_id,` target_id),
  FOREIGN KEY (requester_id) REFERENCES users(id),
  FOREIGN KEY (target_id) REFERENCES users(id)
);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID,
  type post_type DEFAULT NORMAL,
  status post_status DEFAULT PUBLISHED,
  content TEXT,
  is_sponsored BOOLEAN DEFAULT FALSE,
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  shares_count INT DEFAULT 0,
  views_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  published_at TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE TABLE post_medias (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID,
  url TEXT NOT NULL,
  media_type media_type,
  width INT,
  height INT,
  size INT,
  order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (post_id) REFERENCES posts(id)
);

CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID,
  author_id UUID,
  parent_id UUID,
  content TEXT,
  likes_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (post_id) REFERENCES posts(id),
  FOREIGN KEY (author_id) REFERENCES users(id),
  FOREIGN KEY (parent_id) REFERENCES comments(id)
);

CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  post_id UUID,
  comment_id UUID,
  created_at TIMESTAMP DEFAULT NOW(),
  `UNIQUE(user_id,` post_id),
  `UNIQUE(user_id,` comment_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (post_id) REFERENCES posts(id),
  FOREIGN KEY (comment_id) REFERENCES comments(id)
);

CREATE TABLE saved_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  post_id UUID,
  created_at TIMESTAMP DEFAULT NOW(),
  `UNIQUE(user_id,` post_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (post_id) REFERENCES posts(id)
);

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE,
  slug TEXT UNIQUE,
  description TEXT,
  icon_url TEXT,
  parent_id UUID,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (parent_id) REFERENCES categories(id)
);

CREATE TABLE ebooks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  cover_url TEXT,
  file_url TEXT,
  page_count INT,
  language TEXT DEFAULT pt-BR,
  price DECIMAL(10,2),
  discount_price DECIMAL(10,2),
  status ebook_status DEFAULT DRAFT,
  is_featured BOOLEAN DEFAULT FALSE,
  purchases_count INT DEFAULT 0,
  rating_average DECIMAL(3,2) DEFAULT 0,
  ratings_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  published_at TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE TABLE ebook_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ebook_id UUID,
  category_id UUID,
  `UNIQUE(ebook_id,` category_id),
  FOREIGN KEY (ebook_id) REFERENCES ebooks(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE ebook_ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ebook_id UUID,
  user_id UUID,
  rating INT,
  review TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  `UNIQUE(ebook_id,` user_id),
  FOREIGN KEY (ebook_id) REFERENCES ebooks(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_id UUID,
  ebook_id UUID,
  amount DECIMAL(10,2),
  platform_fee DECIMAL(10,2),
  author_earning DECIMAL(10,2),
  payment_method payment_method,
  payment_status payment_status DEFAULT PENDING,
  gateway_id TEXT,
  gateway_response JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  paid_at TIMESTAMP,
  refunded_at TIMESTAMP,
  FOREIGN KEY (buyer_id) REFERENCES users(id),
  FOREIGN KEY (ebook_id) REFERENCES ebooks(id)
);

CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE,
  balance DECIMAL(10,2) DEFAULT 0,
  total_earned DECIMAL(10,2) DEFAULT 0,
  total_withdrawn DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE withdrawals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  amount DECIMAL(10,2),
  status withdrawal_status DEFAULT PENDING,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  type notification_type,
  content TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE ads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  status ad_status DEFAULT PAUSED,
  placement ad_placement DEFAULT FEED,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
