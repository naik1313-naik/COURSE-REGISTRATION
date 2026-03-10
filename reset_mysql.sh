#!/bin/bash
set -x

brew services stop mysql
killall -9 mysqld || true
killall -9 mysqld || true
sleep 3

rm -f /tmp/my_temp.sock /tmp/my_temp.sock.lock
rm -f /tmp/my_temp_x.sock /tmp/my_temp_x.sock.lock

mysqld --skip-grant-tables --skip-networking --socket=/tmp/my_temp.sock --mysqlx-socket=/tmp/my_temp_x.sock &
MYSQLD_PID=$!
sleep 5

mysql -S /tmp/my_temp.sock -u root -e "UPDATE mysql.user SET authentication_string=null WHERE User='root'; FLUSH PRIVILEGES; ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'root'; FLUSH PRIVILEGES;"
if [ $? -ne 0 ]; then
    echo "Failed to reset using mysql_native_password, trying caching_sha2_password"
    mysql -S /tmp/my_temp.sock -u root -e "UPDATE mysql.user SET authentication_string=null WHERE User='root'; FLUSH PRIVILEGES; ALTER USER 'root'@'localhost' IDENTIFIED BY 'root'; FLUSH PRIVILEGES;"
fi

kill -9 $MYSQLD_PID
killall -9 mysqld || true
sleep 3

brew services start mysql
sleep 5

mysql -u root -proot < /Users/abhishekchandankeri/Desktop/COURCE/database/schema.sql

echo "Database preparation complete."
