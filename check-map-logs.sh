#!/bin/bash

echo "=========================================="
echo "Checking Android Map Logs"
echo "=========================================="
echo ""
echo "Looking for Google Maps API errors..."
echo ""

# Check for API key errors
adb logcat -d | grep -i "maps\|google\|api.*key\|authorization" | tail -20

echo ""
echo "=========================================="
echo "Checking for MapView errors..."
echo ""

# Check for MapView specific errors
adb logcat -d | grep -i "mapview\|react.*maps" | tail -20

echo ""
echo "=========================================="
echo "Recent errors..."
echo ""

# General errors
adb logcat -d *:E | tail -30

echo ""
echo "=========================================="
echo "To see live logs, run:"
echo "adb logcat | grep -i 'maps\|google\|api'"
echo "=========================================="

