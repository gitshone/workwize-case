#!/bin/bash

# Run Laravel tests with Sail
echo "Running Laravel tests with Sail..."
./vendor/bin/sail exec workwize.api php artisan test

# Check if tests passed
if [ $? -eq 0 ]; then
    echo "✅ All tests passed!"
else
    echo "❌ Some tests failed!"
    exit 1
fi
