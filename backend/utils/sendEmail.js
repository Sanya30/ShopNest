const nodemailer = require('nodemailer'); 

const sendEmail = async (to,subject,text) =>{
    try { 

        const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
        },
        connectionTimeout: 20000,
        greetingTimeout: 20000,
        socketTimeout: 30000
        }); 

        const mailoptions = {
            from : process.env.EMAIL_USER, 
            to,
            subject, 
            text
        }; 

        await transporter.sendMail(mailoptions);
        console.log('email sent'); 
       }

    catch(error){
        console.error("Error sending email", error); 
        throw error; 
    }

}

module.exports = sendEmail;

