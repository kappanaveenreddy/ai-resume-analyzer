import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function createTestPdf() {
  const doc = new PDFDocument();
  const filePath = path.join(__dirname, 'test-files', 'valid_resume.pdf');
  
  // Ensure directory exists
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);
  
  // Add content
  doc.fontSize(20).text('JOHN DOE', { align: 'center' });
  doc.fontSize(12).text('Senior Software Engineer', { align: 'center' });
  doc.text('Email: john@example.com | Phone: (555) 123-4567', { align: 'center' });
  doc.moveDown();
  
  doc.fontSize(14).text('PROFESSIONAL EXPERIENCE', { underline: true });
  doc.fontSize(11).text('Senior Software Engineer at Tech Company (2020 - Present)');
  doc.text('Led development of microservices architecture using Node.js and React. Managed team of 5 engineers. Improved API performance by 40%.');
  doc.moveDown(0.5);
  
  doc.text('Software Engineer at StartUp Inc (2018 - 2020)');
  doc.text('Developed full-stack web applications using TypeScript and MongoDB. Implemented CI/CD pipelines with Docker and Kubernetes.');
  doc.moveDown();
  
  doc.fontSize(14).text('SKILLS', { underline: true });
  doc.fontSize(11).text('Languages: JavaScript, TypeScript, Python, Go');
  doc.text('Frameworks: React, Next.js, Node.js, Express');
  doc.text('Databases: MongoDB, PostgreSQL, Redis');
  doc.text('DevOps: Docker, Kubernetes, AWS, CI/CD');
  doc.moveDown();
  
  doc.fontSize(14).text('EDUCATION', { underline: true });
  doc.fontSize(11).text('Bachelor of Science in Computer Science - University State (2018)');
  
  doc.end();
  
  return new Promise((resolve) => {
    stream.on('finish', () => {
      console.log(`✓ Created test PDF at: ${filePath}`);
      resolve(filePath);
    });
  });
}

createTestPdf().catch(console.error);
