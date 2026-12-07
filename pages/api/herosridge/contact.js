import nodemailer from 'nodemailer';

export const config = {
    api: {
        bodyParser: {
            sizeLimit: '2mb',
        },
    },
};

const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

const EMAIL_PATTERN = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

const AUTO_REPLY_SUBJECT = "Your Hero's Ridge Nomination Has Been Received";

const AUTO_REPLY_PARAGRAPHS = [
    "Thank you very much for submitting a nomination for the Hero’s Ridge 2026–2027 season. We have received your application.",
    "Due to tremendous interest in the program, all home games for this season have been assigned. Your submission will be kept on file and carried forward for consideration in the 2027–2028 season.",
    "Thank you again for your interest in Hero’s Ridge and for taking the time to submit a nomination.",
];

const AUTO_REPLY_SIGNOFF = ["Kind regards,", "The Lépine Team"];

const AUTO_REPLY_TEXT = [...AUTO_REPLY_PARAGRAPHS, AUTO_REPLY_SIGNOFF.join("\n\n")].join("\n\n");

const AUTO_REPLY_HTML = `
    <div style="font-family: Arial, Helvetica, sans-serif; font-size: 15px; line-height: 1.5; color: #222;">
        ${AUTO_REPLY_PARAGRAPHS.map((p) => `<p>${p}</p>`).join("\n        ")}
        <p>${AUTO_REPLY_SIGNOFF[0]}</p>
        <p>${AUTO_REPLY_SIGNOFF[1]}</p>
    </div>
`;

// Unique, valid addresses from the sponsor and veteran fields (both optional).
const getAutoReplyRecipients = (...emails) => {
    const seen = new Set();
    return emails
        .map((email) => (typeof email === "string" ? email.trim() : ""))
        .filter((email) => {
            const key = email.toLowerCase();
            if (!EMAIL_PATTERN.test(email) || seen.has(key)) return false;
            seen.add(key);
            return true;
        });
};

const sendAutoReplies = async (transporter, recipients) => {
    const results = await Promise.allSettled(
        recipients.map((to) =>
            transporter.sendMail({
                from: '"Hero\'s Ridge" <nodemailer@lepinecorp.com>',
                replyTo: 'events@lepineapartments.com',
                to,
                subject: AUTO_REPLY_SUBJECT,
                text: AUTO_REPLY_TEXT,
                html: AUTO_REPLY_HTML,
            })
        )
    );

    results.forEach((result, i) => {
        if (result.status === "rejected") {
            console.error(`Hero's Ridge auto-reply error (recipient ${i + 1}):`, result.reason);
        }
    });
};

export default async function handler(req, res) {
    if (req.method === "POST") {
        const vetName = req.body.vetName;
        const vetMailingAddress = req.body.vetMailingAddress;
        const vetEmail = req.body.vetEmail;
        const vetPhoneNumber = req.body.vetPhoneNumber;
        const vetBio = req.body.vetBio;
        const element = req.body.element;
        const trade = req.body.trade;
        const rank = req.body.rank;
        const yearsOfService = req.body.yearsOfService;
        const deployments = req.body.deployments;
        const careerHighlights = req.body.careerHighlights;
        const hoodieSize = req.body.hoodieSize;
        const photoName = req.body.photoName;
        const photoType = req.body.photoType;
        const photoData = req.body.photoData;

        const sponsorName = req.body.sponsorName;
        const sponsorMailingAddress = req.body.sponsorMailingAddress;
        const sponsorEmail = req.body.sponsorEmail;
        const sponsorPhoneNumber = req.body.sponsorPhoneNumber;

        const html = `
            <h2>Hero's Ridge Form Submission</h2>
            <p>A new form submission has been received!</p>

            <h3>Veteran Info:</h3>
            <p>Name: ${vetName}</p>
            <p>Mailing Address: ${vetMailingAddress}</p>
            <p>Email: ${vetEmail}</p>
            <p>Phone Number: ${vetPhoneNumber}</p>
            <p>Bio: ${vetBio}</p>
            <p>Element: ${element}</p>
            <p>Trade: ${trade}</p>
            <p>Rank: ${rank}</p>
            <p>Years of Service: ${yearsOfService}</p>
            <p>Deployments: ${deployments}</p>
            <p>Career Highlights: ${careerHighlights}</p>
            <p>Hoodie Size: ${hoodieSize}</p>
            <p>Photo: ${photoData ? photoName : 'None provided'}</p>

            <br/>

            <h3>Sponsor Info:</h3>
            <p>Name: ${sponsorName}</p>
            <p>Mailing Address: ${sponsorMailingAddress}</p>
            <p>Email: ${sponsorEmail}</p>
            <p>Phone Number: ${sponsorPhoneNumber}</p>
        `;

        const transporter = nodemailer.createTransport({
            host: 'smtp.office365.com',
            port: 587,
            secure: false,
            auth: {
                user: process.env.NODEMAILER_USER,
                pass: process.env.NODEMAILER_PASSWORD,
            },
        });

        const attachments = [];
        if (photoData && ALLOWED_PHOTO_TYPES.includes(photoType)) {
            const base64Content = photoData.split('base64,')[1];
            if (base64Content) {
                attachments.push({
                    filename: photoName || 'veteran-photo',
                    content: base64Content,
                    encoding: 'base64',
                    contentType: photoType,
                });
            }
        }

        try {
            let message = {
                from: '"Lépine Mailer", <nodemailer@lepinecorp.com>',
                to: 'kate@lepineapartments.com,events@lepineapartments.com',
                bcc: 'ryan.peterson@lepinecorp.com',
                html,
                subject: "Hero's Ridge Form Submission",
                attachments
            }

            await transporter.sendMail(message);

            // Confirmation to the nominator and nominee. Failures are logged only:
            // the nomination already reached the team, so the submit still succeeds.
            await sendAutoReplies(transporter, getAutoReplyRecipients(sponsorEmail, vetEmail));

            return res.status(200).json({ message: 'Thank you! Your submission has been received.' });
        } catch (error) {
            console.error("Hero's Ridge sendMail error:", error);
            return res.status(400).json({ error: 'Something went wrong! Please email herosridge@lepinecorp.com' });
        }
    } else {
        return res.status(400).json({ message: "Forbidden" });
    }
}
