# Redis Introduction



Redis (Remote Dictionary Server) is an in-memory database that stores data in RAM instead of disk, making it extremely fast. It is mainly used to cache frequently accessed data and reduce the load on the main database, which improves system performance and response time.

- Stores frequently accessed data so applications can retrieve it quickly without querying the main database, improving performance and response time.
- Used to store user sessions for fast authentication and helps manage queues, leaderboards, and analytics in applications requiring quick updates.

> **Example:** An e-commerce website can use Redis to cache product details so users can load product pages much faster.

## Real-World Applications

Redis is widely used by large-scale applications to handle high-speed data access, real-time processing, and efficient caching.

- **Amazon & Flipkart:** Use Redis to cache product details, prices, and user sessions, ensuring fast page loads and smooth checkout during high traffic sales.
- **Netflix:** Uses Redis for caching frequently accessed content data and managing real-time user sessions to deliver a seamless streaming experience.
- **Facebook & Instagram:** Use Redis to handle real-time notifications, feeds, and user activity for fast and responsive interactions.
- **Uber:** Uses Redis for real-time location tracking, ride matching, and surge pricing calculations.

## Working

Redis acts as a caching layer between the database and the client to speed up data access and reduce the load on the main database.

When a client asks for data, the API Gateway forwards the request to Redis.

![Working of Redis](https://media.geeksforgeeks.org/wp-content/uploads/20250702114605187766/working_of_redis_server.webp)

### How Redis Works

1. **Request Handling:** The client request is routed through the API Gateway, which first checks Redis for the required data.

2. **Cache Hit:** If the data exists in Redis, it is returned immediately without accessing the database.

3. **Cache Miss:** If the data is not found in Redis, the request is forwarded to the main database.

4. **Cache Update:** The data retrieved from the database is stored in Redis for future requests.

5. **Response to Client:** The API Gateway sends the final response to the client using data from Redis or the database.

> **Example:** When a user visits a popular product page, Redis serves the cached product information instantly instead of querying the database every time.

## Installing Redis

Before starting to learn Redis, we need to install Redis on our system.

For Windows:

[Install Redis on Windows](https://www.geeksforgeeks.org/python/install-redis-on-windows/)

## Redis with Python

The Python `redis` library can be used to connect and communicate with a Redis server.

```python
import redis

r = redis.Redis(host='localhost', port=6379, db=0)

r.set('name', 'Alia')
print(r.get('name').decode('utf-8'))

r.set('name', 'Riya')
print(r.get('name').decode('utf-8'))

r.delete('name')
print(r.get('name'))