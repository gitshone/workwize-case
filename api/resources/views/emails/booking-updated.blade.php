<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Booking Updated</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f59e0b; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
        .label { font-weight: bold; color: #6b7280; }
        .value { color: #111827; }
        .changes { background: #fef3c7; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📝 Booking Updated</h1>
            <p>Your workspace booking has been modified</p>
        </div>
        
        <div class="content">
            <h2>Hello {{ $user->name }},</h2>
            
            <p>Your workspace booking has been updated. Here are the current details:</p>
            
            <div class="booking-details">
                <h3>📋 Updated Booking Information</h3>
                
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
            
            @if(!empty($changes))
            <div class="changes">
                <h4>🔄 Changes Made:</h4>
                <ul>
                    @foreach($changes as $field => $value)
                        <li><strong>{{ ucfirst(str_replace('_', ' ', $field)) }}:</strong> {{ $value }}</li>
                    @endforeach
                </ul>
            </div>
            @endif
            
            <p><strong>Please note the updated details and arrive accordingly.</strong></p>
            
            <p>If you have any questions about these changes, please don't hesitate to contact us.</p>
            
            <p>Best regards,<br>The WorkWize Team</p>
        </div>
        
        <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>Booking ID: #{{ $booking->id }}</p>
        </div>
    </div>
</body>
</html>
