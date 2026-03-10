#!/bin/bash
set -x

brew services stop mysql
killall -9 mysqld || true
rm -f /tmp/my_temp.sock /tmp/my_temp.sock.lock /tmp/my_temp_x.sock /tmp/my_temp_x.sock.lock
sleep 3

mysqld --skip-grant-tables --skip-networking --socket=/tmp/my_temp.sock --mysqlx-socket=/tmp/my_temp_x.sock &
MYSQLD_PID=$!
sleep 5

mysql -S /tmp/my_temp.sock -u root -e "FLUSH PRIVILEGES; CREATE USER IF NOT EXISTS 'admin'@'localhost' IDENTIFIED BY 'admin123'; ALTER USER 'admin'@'localhost' IDENTIFIED BY 'admin123'; GRANT ALL PRIVILEGES ON *.* TO 'admin'@'localhost' WITH GRANT OPTION; FLUSH PRIVILEGES;"

kill -9 $MYSQLD_PID
killall -9 mysqld || true
sleep 3

brew services start mysql
sleep 5

mysql -u admin -padmin123 -e "SHOW DATABASES;"
if [ $? -eq 0 ]; then
    echo "Successfully connected!"
    mysql -u admin -padmin123 < /Users/abhishekchandankeri/Desktop/COURCE/database/schema.sql
else
    echo "Still failed to connect."
fi

echo "Database preparation complete."
