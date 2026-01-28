CREATE  DATABASE Kuku_FeedsDB
 USE Kuku_FeedsDB

CREATE TABLE Users (
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    contact_phone VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    role VARCHAR(10) CHECK (role IN ('ADMIN', 'USER', 'BANNED')) DEFAULT 'USER',
    created_at DATETIME DEFAULT GETDATE()
);
INSERT INTO Users ( first_name, last_name ,email, contact_phone, password, role)
VALUES
('Admin',' User', 'admin@kuku.com', '0700000000', 'hashedpassword1', 'ADMIN'),
('John',' Kamau', 'john@gmail.com', '0712345678', 'hashedpassword2', 'USER'),
('Mary',' Wanjiku', 'mary@gmail.com', '0798765432', 'hashedpassword3', 'USER');

SELECT* FROM Users
UPDATE Users
SET role = 'USER'
WHERE user_id = 9; 
SELECT password FROM Users;

CREATE TABLE FeedDescription(
    feedDesc_id INT IDENTITY(1,1) PRIMARY KEY,
    feed_name VARCHAR(100) NOT NULL,
    feed_type VARCHAR(10) CHECK (feed_type IN ('STARTER', 'GROWER', 'LAYER')) NOT NULL,
    description TEXT,
    imageURL NVARCHAR(255) 
    created_at DATETIME DEFAULT GETDATE()
);
INSERT INTO FeedDescription (feed_name, feed_type,  description)
VALUES
('Broiler Starter 50kg', 'STARTER', 'For chicks 0–4 weeks'),
('Broiler Grower 50kg', 'GROWER',  'For broilers 5–8 weeks'),
('Layer Mash 50kg', 'LAYER',  'For egg-laying hens');

CREATE TABLE Feeds (
    feed_id INT IDENTITY(1,1) PRIMARY KEY,
    feed_desc_id INT REFERENCES FeedDescription(feedDesc_id),
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL CHECK (stock >= 0),
    is_active BIT DEFAULT 1,
    created_at DATETIME DEFAULT GETDATE()
);
SELECT *FROM Feeds

ALTER TABLE Feeds
ALTER COLUMN feed_desc_id INT NOT NULL;


ALTER TABLE Feeds
DROP COLUMN feed_type
ADD imageURL NVARCHAR(255) 

ALTER TABLE Feeds
DROP CONSTRAINT CK__Feeds__feed_type__6383C8BA;

EXEC sp_help 'Feeds';



SET FOREIGN_KEYS_CHECKS =0;
DROP TABLE Order_items;
DROP TABLE Bookings;
DROP TABLE SupportingTickets ;
DROP TABLE Feeds;


SET FOREIGN_KEY_CHECKS =1;

INSERT INTO Feeds (feed_desc_id, price, stock)
VALUES
(1, 3200.00, 100),
(2, 3000.00, 80),
(3, 2800.00, 120);



CREATE TABLE Bookings (
    booking_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    feed_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    status VARCHAR(10) CHECK (status IN ('PENDING', 'CONFIRMED', 'EXPIRED', 'CANCELLED')) DEFAULT 'PENDING',
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_booking_user FOREIGN KEY (user_id)
        REFERENCES users(user_id),

    CONSTRAINT fk_booking_feed FOREIGN KEY (feed_id)
        REFERENCES feeds(feed_id)
);

ALTER TABLE Bookings
ADD total_amount INT 
INSERT INTO Bookings (user_id, feed_id, quantity, status, expires_at)
VALUES
(2, 1, 5, 'PENDING', DATEADD(DAY, 2, GETDATE())),
(3, 3, 10, 'CONFIRMED', DATEADD(DAY, 1, GETDATE()));


CREATE TABLE Orders (
    order_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(20) CHECK (payment_method IN ('MPESA', 'CASH_ON_DELIVERY')) NOT NULL,
    status VARCHAR(15) CHECK (status IN ('PENDING', 'PAID', 'PROCESSING', 'DELIVERED', 'CANCELLED')) DEFAULT 'PENDING',
    created_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_order_user FOREIGN KEY (user_id)
        REFERENCES users(user_id)
);

INSERT INTO Orders (user_id, total_amount, payment_method, status)
VALUES
(2, 16000.00, 'CASH_ON_DELIVERY', 'PAID'),
(3, 28000.00, 'MPESA', 'PROCESSING');



CREATE TABLE Order_items (
    order_item_id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT NOT NULL,
    feed_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    price DECIMAL(10,2) NOT NULL,

    CONSTRAINT fk_order_item_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id),

    CONSTRAINT fk_order_item_feed FOREIGN KEY (feed_id)
        REFERENCES feeds(feed_id)
);


INSERT INTO Order_items (order_id, feed_id, quantity, price)
VALUES
(1, 1, 5, 3200.00),
(2, 3, 10, 2800.00);


CREATE TABLE Payments (
    payments_id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(20),
    payment_status VARCHAR(10) CHECK (payment_status IN ('PENDING', 'SUCCESS', 'FAILED')) DEFAULT 'PENDING',
    transaction_ref VARCHAR(100),
    created_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_payment_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id)
);

INSERT INTO payments (order_id, amount, payment_method, payment_status, transaction_ref)
VALUES
(2, 28000.00, 'MPESA', 'SUCCESS', 'MPESA123456');


CREATE TABLE SupportTickets (
ticket_id INT IDENTITY PRIMARY KEY,
user_id INT REFERENCES Users(user_id),
subject NVARCHAR(255),
ticket_description NVARCHAR(MAX),
ticket_status NVARCHAR(50) DEFAULT 'Open',
created_at DATETIME DEFAULT GETDATE(),
updated_at DATETIME DEFAULT GETDATE(),
booking_id INT NOT NULL REFERENCES Bookings(booking_id)
);
INSERT INTO SupportTickets (user_id,booking_id, subject, ticket_description )
VALUES
(1,2, 'Slow delivery process', 'Delivery took a bit too long'),
(2,3, 'Billing Error', 'Incorrect feed amount charged');
