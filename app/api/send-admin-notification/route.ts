import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, doctorName, doctorEmail, planName, planAmount, paymentId } = body;

    // Super admin email address
    const SUPER_ADMIN_EMAIL = 'divyesh@apexmeridian.xyz';

    // Email content
    const emailSubject = 'New Doctor Subscription - Action Required';
    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; border-radius: 10px;">
        <div style="background: linear-gradient(135deg, #3B82F6 0%, #10B981 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🎉 New Doctor Subscription</h1>
        </div>
        
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">
            A new doctor has successfully subscribed and completed payment. Please review and approve their account.
          </p>
          
          <div style="background: #EFF6FF; border-left: 4px solid #3B82F6; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <h2 style="color: #1E40AF; margin-top: 0; font-size: 18px;">Doctor Details</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #6B7280; font-weight: 600;">Name:</td>
                <td style="padding: 8px 0; color: #111827;">${doctorName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6B7280; font-weight: 600;">Email:</td>
                <td style="padding: 8px 0; color: #111827;">${doctorEmail}</td>
              </tr>
            </table>
          </div>
          
          <div style="background: #F0FDF4; border-left: 4px solid #10B981; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <h2 style="color: #065F46; margin-top: 0; font-size: 18px;">Subscription Details</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #6B7280; font-weight: 600;">Plan:</td>
                <td style="padding: 8px 0; color: #111827; font-weight: bold;">${planName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6B7280; font-weight: 600;">Amount:</td>
                <td style="padding: 8px 0; color: #111827; font-weight: bold;">₹${planAmount.toLocaleString('en-IN')}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6B7280; font-weight: 600;">Payment ID:</td>
                <td style="padding: 8px 0; color: #111827; font-family: monospace; font-size: 12px;">${paymentId}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #6B7280; font-weight: 600;">Status:</td>
                <td style="padding: 8px 0;">
                  <span style="background: #10B981; color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">PAID</span>
                </td>
              </tr>
            </table>
          </div>
          
          <div style="background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <h3 style="color: #92400E; margin-top: 0; font-size: 16px;">⚡ Action Required</h3>
            <p style="color: #78350F; margin: 0;">
              Please login to the admin dashboard to:
            </p>
            <ul style="color: #78350F; margin: 10px 0;">
              <li>Verify doctor credentials</li>
              <li>Review subscription payment</li>
              <li>Approve and assign doctor_admin role</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
               style="display: inline-block; background: linear-gradient(135deg, #3B82F6 0%, #10B981 100%); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              Go to Admin Dashboard
            </a>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; color: #6B7280; font-size: 12px;">
            <p>This is an automated notification from CURA Healthcare Platform</p>
            <p>© ${new Date().getFullYear()} CURA. All rights reserved.</p>
          </div>
        </div>
      </div>
    `;

    // In production, you would use a service like SendGrid, AWS SES, or Resend
    // For now, we'll log it and return success
    console.log('=== EMAIL NOTIFICATION ===');
    console.log('To:', SUPER_ADMIN_EMAIL);
    console.log('Subject:', emailSubject);
    console.log('Doctor:', doctorName, doctorEmail);
    console.log('Plan:', planName, '₹' + planAmount);
    console.log('Payment ID:', paymentId);
    console.log('=========================');

    // TODO: Integrate actual email service
    // Example with SendGrid:
    // await sendgrid.send({
    //   to: SUPER_ADMIN_EMAIL,
    //   from: 'noreply@cura.health',
    //   subject: emailSubject,
    //   html: emailBody,
    // });

    // Example with Resend:
    // await resend.emails.send({
    //   from: 'CURA <noreply@cura.health>',
    //   to: SUPER_ADMIN_EMAIL,
    //   subject: emailSubject,
    //   html: emailBody,
    // });

    return NextResponse.json({ 
      success: true, 
      message: 'Admin notification sent successfully',
      // Return email details for testing
      emailDetails: {
        to: SUPER_ADMIN_EMAIL,
        subject: emailSubject,
        doctor: doctorName,
        plan: planName,
        amount: planAmount,
      }
    });
  } catch (error) {
    console.error('Error sending admin notification:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send notification' },
      { status: 500 }
    );
  }
}
