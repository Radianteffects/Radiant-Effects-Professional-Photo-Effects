#!/usr/bin/env python3
import qrcode
import os

# Get the app URL
app_url = "https://f089fb05-392c-4960-83a7-193e124c6f8c-00-196ezp1j688v7.kirk.replit.dev"

# Create QR code
qr = qrcode.QRCode(
    version=1,
    error_correction=qrcode.constants.ERROR_CORRECT_L,
    box_size=10,
    border=4,
)
qr.add_data(app_url)
qr.make(fit=True)

# Create QR code image
img = qr.make_image(fill_color="black", back_color="white")

# Save the image
img.save("app_qr_code.png")

print(f"QR code generated for: {app_url}")
print("QR code saved as: app_qr_code.png")

# Display QR code in terminal using ASCII
qr_terminal = qrcode.QRCode(
    version=1,
    error_correction=qrcode.constants.ERROR_CORRECT_L,
    box_size=1,
    border=2,
)
qr_terminal.add_data(app_url)
qr_terminal.make(fit=True)

print("\nScan this QR code with your phone:")
print("=" * 50)
qr_terminal.print_ascii(invert=True)
print("=" * 50)
print(f"\nOr visit directly: {app_url}")