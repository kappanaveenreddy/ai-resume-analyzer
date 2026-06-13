import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function createTestDocx() {
  const zip = new JSZip();

  // Add [Content_Types].xml
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`);

  // Add _rels/.rels
  zip.folder('_rels').file('.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`);

  // Add word/document.xml with sample resume
  zip.folder('word').file('document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:body>
<w:p><w:r><w:t>JOHN DOE</w:t></w:r></w:p>
<w:p><w:r><w:t>Senior Software Engineer</w:t></w:r></w:p>
<w:p><w:r><w:t>Email: john@example.com | Phone: (555) 123-4567</w:t></w:r></w:p>
<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:t>PROFESSIONAL EXPERIENCE</w:t></w:r></w:p>
<w:p><w:r><w:t>Senior Software Engineer at Tech Company (2020 - Present)</w:t></w:r></w:p>
<w:p><w:r><w:t>Led development of microservices architecture using Node.js and React. Managed team of 5 engineers. Improved API performance by 40%.</w:t></w:r></w:p>
<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:t>Software Engineer at StartUp Inc (2018 - 2020)</w:t></w:r></w:p>
<w:p><w:r><w:t>Developed full-stack web applications using TypeScript and MongoDB. Implemented CI/CD pipelines with Docker and Kubernetes.</w:t></w:r></w:p>
<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:t>SKILLS</w:t></w:r></w:p>
<w:p><w:r><w:t>Languages: JavaScript, TypeScript, Python, Go</w:t></w:r></w:p>
<w:p><w:r><w:t>Frameworks: React, Next.js, Node.js, Express</w:t></w:r></w:p>
<w:p><w:r><w:t>Databases: MongoDB, PostgreSQL, Redis</w:t></w:r></w:p>
<w:p><w:r><w:t>DevOps: Docker, Kubernetes, AWS, CI/CD</w:t></w:r></w:p>
<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:t>EDUCATION</w:t></w:r></w:p>
<w:p><w:r><w:t>Bachelor of Science in Computer Science - University State (2018)</w:t></w:r></w:p>
</w:body>
</w:document>`);

  // Generate the DOCX file
  const buffer = await zip.generateAsync({ type: 'nodebuffer' });
  const outputPath = path.join(__dirname, 'test-files', 'valid_resume.docx');
  
  // Ensure directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(outputPath, buffer);
  console.log(`✓ Created valid DOCX at: ${outputPath}`);
}

createTestDocx().catch(console.error);
