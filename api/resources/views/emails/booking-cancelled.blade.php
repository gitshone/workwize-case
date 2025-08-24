<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Booking Cancelled</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
        .label { font-weight: bold; color: #6b7280; }
        .value { color: #111827; }
        .cancellation-notice { background: #fee2e2; padding: 15px; border-radius: 6px; margin: 15px 0; border-left: 4px solid #dc2626; }
        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>❌ Booking Cancelled</h1>
            <p>Your workspace booking has been cancelled</p>
        </div>
        
        <div class="content">
            <h2>Hello {{ $user->name }},</h2>
            
            <p>We're sorry to inform you that your workspace booking has been cancelled.</p>
            
            <div class="cancellation-notice">
                <h4>⚠️ Cancellation Notice</h4>
                <p>This booking is no longer active and the workspace will not be reserved for you.</p>
            </div>
            
            <div class="booking-details">
                <h3>📋 Cancelled Booking Details</h3>
                
                <div class="detail-row">
                    <span class="label">Workspace:</span>
                    <span class="value">{{ $workspace->name }}</span>
                </div>
                
                <div class="detail-row">
                    <span class="label">Location:</span>
                    <span class="value">{{ $workspace->location }}</span>
                </div>
                
                <div class="detail-row">
                    <span class="label">Date:</span>
                    <span class="value">{{ \Carbon\Carbon::parse($booking->start_time)->format('F j, Y') }}</span>
                </div>
                
                <div class="detail-row">
                    <span class="label">Time:</span>
                    <span class="value">
                        {{ \Carbon\Carbon::parse($booking->start_time)->format('g:i A') }} - 
                        {{ \Carbon\Carbon::parse($booking->end_time)->format('g:i A') }}
                    </span>
                </div>
                
                <div class="detail-row">
                    <span class="label">Duration:</span>
                    <span class="value">{{ $booking->getDurationInHours() }} hours</span>
                </div>
                
                <div class="detail-row">
                    <span class="label">Total Amount:</span>
                    <span class="value">${{ number_format($booking->total_amount, 2) }}</span>
                </div>
                
                @if($booking->notes)
                <div class="detail-row">
                    <span class="label">Notes:</span>
                    <span class="value">{{ $booking->notes }}</span>
                </div>
                @endif
            </div>
            
            <p>If you would like to make a new booking, please visit our platform and select an available time slot.</p>
            
            <p>If you have any questions about this cancellation or need assistance with a new booking, please don't hesitate to contact us.</p>
            
            <p>We apologize for any inconvenience this may have caused.</p>
            
            <p>Best regards,<br>The WorkWize Team</p>
        </div>
        
        <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>Booking ID: #{{ $booking->id }}</p>
        </div>
    </div>
</body>
</html>
