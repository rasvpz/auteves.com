/* ============================================
   AUTEVES ACADEMY - MAIN JAVASCRIPT
   Premium Educational Website
   ============================================ */

(function() {
    'use strict';

    /* ============ PRELOADER ============ */
    window.addEventListener('load', () => {
        const preloader = document.getElementById('preloader');
        setTimeout(() => {
            preloader.classList.add('loaded');
            setTimeout(() => preloader.remove(), 600);
            initAnimations();
        }, 1800);
    });

    /* ============ LOGO ANIMATION (handled in CSS) ============ */

    /* ============ CUSTOM CURSOR ============ */
    const cursor = document.querySelector('.custom-cursor');
    const follow = document.querySelector('.cursor-follow');
    if (cursor && follow && window.innerWidth > 991) {
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
            setTimeout(() => {
                follow.style.left = e.clientX + 'px';
                follow.style.top = e.clientY + 'px';
            }, 80);
        });
        document.querySelectorAll('a, button, .course-card, .ai-card, .feature-card').forEach(el => {
            el.addEventListener('mouseenter', () => {
                follow.style.width = '60px';
                follow.style.height = '60px';
                follow.style.borderColor = 'var(--accent)';
            });
            el.addEventListener('mouseleave', () => {
                follow.style.width = '36px';
                follow.style.height = '36px';
                follow.style.borderColor = 'var(--highlight)';
            });
        });
    }

    /* ============ NAVBAR SCROLL ============ */
    const navbar = document.getElementById('mainNav');
    const backToTop = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        if (window.scrollY > 400) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* ============ SMOOTH SCROLL ============ */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') {
                e.preventDefault();
                return;
            }

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const offset = 80;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
                // Close mobile menu
                const offcanvas = bootstrap.Offcanvas.getInstance(document.getElementById('mobileMenu'));
                if (offcanvas) offcanvas.hide();
            }
        });
    });

    /* ============ HALL TICKET LOOKUP (DEMO DATA) ============ */
    const hallTicketForm = document.getElementById('hallTicketForm');
    if (hallTicketForm) {
        const downloadAvailableAt = new Date('2026-12-12T09:00:00+05:30').getTime();
        const submitButton = hallTicketForm.querySelector('button[type="submit"]');
        const countdown = document.getElementById('hallTicketCountdown');
        let isGenerating = false;

        const updateDownloadAvailability = () => {
            const remainingSeconds = Math.ceil((downloadAvailableAt - Date.now()) / 1000);
            submitButton.disabled = isGenerating || remainingSeconds <= 0;

            if (remainingSeconds <= 0) {
                countdown.textContent = 'Download closed';
                return;
            }

            const days = Math.floor(remainingSeconds / 86400);
            const hours = Math.floor((remainingSeconds % 86400) / 3600);
            const minutes = Math.floor((remainingSeconds % 3600) / 60);
            const seconds = remainingSeconds % 60;
            countdown.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
        };

        updateDownloadAvailability();
        window.setInterval(updateDownloadAvailability, 1000);

        const loadAvatarAsPng = async (path) => {
            const response = await fetch(path);
            if (!response.ok) {
                throw new Error(`Demo avatar request failed (${response.status}).`);
            }

            const avatarUrl = URL.createObjectURL(await response.blob());
            try {
                const avatar = new Image();
                await new Promise((resolve, reject) => {
                    avatar.onload = resolve;
                    avatar.onerror = () => reject(new Error('Unable to load the demo avatar.'));
                    avatar.src = avatarUrl;
                });

                const canvas = document.createElement('canvas');
                canvas.width = avatar.naturalWidth;
                canvas.height = avatar.naturalHeight;
                const context = canvas.getContext('2d');
                if (!context) {
                    throw new Error('Unable to prepare the demo avatar for the PDF.');
                }

                context.drawImage(avatar, 0, 0);
                return canvas.toDataURL('image/png');
            } finally {
                URL.revokeObjectURL(avatarUrl);
            }
        };

        hallTicketForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (Date.now() >= downloadAvailableAt) return;

            const centerCode = hallTicketForm.elements.centerCode.value.trim().toUpperCase();
            const regNo = hallTicketForm.elements.regNo.value.trim().toUpperCase();
            const message = document.getElementById('hallTicketMessage');

            message.textContent = '';
            message.classList.remove('is-success');
            isGenerating = true;
            submitButton.disabled = true;

            try {
                const response = await fetch('assets/studentsData/hallTickets.json');
                if (!response.ok) {
                    throw new Error(`Hall ticket data request failed (${response.status}).`);
                }

                const hallTicketData = await response.json();
                const student = hallTicketData.students.find(record =>
                    record.centerCode.toUpperCase() === centerCode &&
                    record.regNo.toUpperCase() === regNo
                );

                if (!student) {
                    message.textContent = 'No hall ticket was found for that Center Code and Reg No.';
                    return;
                }

                if (!window.jspdf || typeof window.jspdf.jsPDF !== 'function') {
                    throw new Error('The PDF generator library did not load.');
                }

                const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();

                pdf.setFillColor(255, 255, 255);
                pdf.rect(0, 0, pageWidth, pageHeight, 'F');
                pdf.setDrawColor(224, 228, 233);
                pdf.setLineWidth(0.2);
                for (let row = -1; row < 13; row++) {
                    const centerY = row * 26;
                    const offset = row % 2 === 0 ? 0 : 18;
                    for (let col = -1; col < 8; col++) {
                        const centerX = col * 36 + offset;
                        pdf.line(centerX, centerY - 13, centerX + 18, centerY);
                        pdf.line(centerX + 18, centerY, centerX, centerY + 13);
                        pdf.line(centerX, centerY + 13, centerX - 18, centerY);
                        pdf.line(centerX - 18, centerY, centerX, centerY - 13);
                    }
                }

                pdf.setTextColor(244, 224, 224);
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(27);
                pdf.text('Computer Generator Hall Ticket', pageWidth / 2, 154, {
                    align: 'center',
                    angle: 35
                });

                pdf.setDrawColor(170, 35, 35);
                pdf.setLineWidth(0.8);
                pdf.rect(10, 10, pageWidth - 20, pageHeight - 20);

                pdf.setTextColor(150, 25, 25);
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(16);
                pdf.text('KERALA COMPUTER SAKSHARATHA MISSION', pageWidth / 2, 23, { align: 'center' });
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(10);
                pdf.text('Associated with Auteves Academy, Cherpulassery', pageWidth / 2, 31, { align: 'center' });
                pdf.setDrawColor(170, 35, 35);
                pdf.setLineWidth(1);
                pdf.line(20, 38, pageWidth - 20, 38);

                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(18);
                pdf.text('HALL TICKET', pageWidth / 2, 50, { align: 'center' });
                pdf.setTextColor(75, 85, 99);
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(9);
                pdf.text('**This Hall Ticket is valid for both Theory and Practical Examinations.**', pageWidth / 2, 57, {
                    align: 'center'
                });

                pdf.setFillColor(255, 235, 235);
                pdf.setDrawColor(170, 35, 35);
                pdf.roundedRect(40, 62, pageWidth - 80, 10, 1.5, 1.5, 'FD');
                pdf.setTextColor(150, 25, 25);
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(11);
                pdf.text('KCSM', pageWidth / 2, 69, { align: 'center' });

                const fields = [
                    ['Candidate Name', student.candidateName],
                    ['Center Code', student.centerCode],
                    ['Registration Number', student.regNo],
                    ['Course', student.courseName],
                    ['Exam', student.examTitle || hallTicketData.title],
                    ['Exam Date', student.examDate],
                    ['Reporting Time', student.examTime]
                ];
                let y = 88;
                fields.forEach(([label, value]) => {
                    pdf.setTextColor(100, 116, 139);
                    pdf.setFont('helvetica', 'bold');
                    pdf.setFontSize(9);
                    pdf.text(label.toUpperCase(), 25, y);
                    pdf.setTextColor(31, 41, 55);
                    pdf.setFont('helvetica', 'normal');
                    pdf.setFontSize(13);
                    const valueLines = pdf.splitTextToSize(String(value || 'Not provided'), 105);
                    pdf.text(valueLines, 25, y + 7);
                    y += 20 + (valueLines.length - 1) * 6;
                });

                pdf.setFillColor(230, 240, 251);
                pdf.setDrawColor(160, 185, 215);
                pdf.rect(148, 88, 42, 49, 'FD');
                pdf.addImage(await loadAvatarAsPng(student.photo), 'PNG', 150, 90, 38, 44);
                pdf.setTextColor(75, 85, 99);
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(7);
                pdf.text('Fix your photo here', 169, 142, { align: 'center' });

                pdf.setDrawColor(190, 198, 208);
                pdf.line(20, 236, pageWidth - 20, 236);
                pdf.setTextColor(31, 41, 55);
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(10);
                pdf.text('PHOTO AND SEAL NOTE', 20, 244);
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(8);
                pdf.text('This avatar is a placeholder. For a real exam, confirm photo and seal requirements', 20, 251);
                pdf.text('directly with the authorized issuing centre. No official photo or seal is represented here.', 20, 257);

                pdf.setFillColor(255, 235, 235);
                pdf.setDrawColor(170, 35, 35);
                pdf.roundedRect(20, 264, pageWidth - 40, 14, 1.5, 1.5, 'FD');
                pdf.setTextColor(150, 25, 25);
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(9);
                pdf.text('At examination time, carry the valid ticket issued by the exam authority.', pageWidth / 2, 270, {
                    align: 'center'
                });
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(8);
                pdf.text('Any document without a proper photograph and an official seal will not be considered valid.', pageWidth / 2, 275, {
                    align: 'center'
                });

                const safeRegNo = String(student.regNo).replace(/[^A-Za-z0-9_-]/g, '');
                pdf.save(`Hall-Ticket-Demo-${safeRegNo}.pdf`);

                message.textContent = 'Your sample demo PDF download has started.';
                message.classList.add('is-success');
            } catch (error) {
                console.error('Unable to generate hall ticket:', error);
                message.textContent = 'Unable to generate the sample PDF right now. Please try again later.';
            } finally {
                isGenerating = false;
                updateDownloadAvailability();
            }
        });
    }

    /* ============ CERTIFICATE LOOKUP ============ */
    const certificateForm = document.getElementById('certificateForm');
    if (certificateForm) {
        const submitButton = document.getElementById('certificateSubmitButton');
        const message = document.getElementById('certificateMessage');
        const result = document.getElementById('certificateResult');
        const studentName = document.getElementById('certificateStudentName');
        const certificateImage = document.getElementById('certificateImage');
        const whatsappLink = document.getElementById('certificateWhatsappLink');
        const certificateNavigationButton = document.getElementById('certificateNavigationButton');
        const certificateNavigationIcon = certificateNavigationButton.querySelector('i');
        const certificateNavigationLabel = certificateNavigationButton.querySelector('span');
        let lookupId = 0;
        let certificateVersion = 0;
        let selectedStudent = null;
        let courseCertificatePath = '';
        let additionalCertificatePath = '';
        let showingAdditionalCertificate = false;

        function setCertificateNavigationLabel() {
            const label = showingAdditionalCertificate ? 'Previous Certificate' : 'Next Certificate';
            certificateNavigationLabel.textContent = label;
            certificateNavigationButton.setAttribute('aria-label', label);
            certificateNavigationIcon.className = showingAdditionalCertificate
                ? 'bi bi-arrow-left'
                : 'bi bi-arrow-right';
        }

        function showStudentCertificate(student) {
            const currentCertificateVersion = ++certificateVersion;
            const safeHallTicketNo = String(student.regNo).replace(/[^A-Za-z0-9_-]/g, '');
            const additionalPath = typeof student.more === 'string' ? student.more.trim() : '';
            const isAdditionalPath = additionalPath &&
                !/^(?:no|yes)$/i.test(additionalPath) &&
                (() => {
                    try {
                        const url = new URL(additionalPath, document.baseURI);
                        return url.protocol === 'http:' || url.protocol === 'https:';
                    } catch (error) {
                        return false;
                    }
                })();
            let courseLoaded = false;
            let additionalLoaded = false;

            selectedStudent = student;
            courseCertificatePath = `assets/certificate/${safeHallTicketNo}.jpg`;
            additionalCertificatePath = '';
            showingAdditionalCertificate = false;
            certificateNavigationButton.hidden = true;
            setCertificateNavigationLabel();

            certificateImage.alt = `Certificate for ${student.candidateName}`;
            certificateImage.onload = () => {
                if (currentCertificateVersion !== certificateVersion) return;
                courseLoaded = true;
                result.hidden = false;
                const whatsappMessage = `Hello Academic Head of Auteves Academy, there is a name mismatch on my certificate. My correct name is: ${student.candidateName}. My hall ticket ID is: ${student.regNo}. Please help me correct it.`;
                whatsappLink.href = `https://wa.me/919446447841?text=${encodeURIComponent(whatsappMessage)}`;
                message.textContent = 'Please check your name on the certificate carefully and verify that it is spelt correctly. If you notice any spelling mistakes or discrepancies, kindly inform us immediately by clicking the below button';
                message.classList.add('is-success');
                certificateNavigationButton.hidden = !(additionalLoaded && isAdditionalPath);
            };
            certificateImage.onerror = () => {
                if (currentCertificateVersion !== certificateVersion) return;
                certificateNavigationButton.hidden = true;
                if (showingAdditionalCertificate) {
                    showingAdditionalCertificate = false;
                    setCertificateNavigationLabel();
                    certificateImage.src = courseCertificatePath;
                    message.textContent = 'The additional certificate could not be loaded.';
                    message.classList.remove('is-success');
                    return;
                }
                result.hidden = true;
                message.textContent = `No certificate image was found for hall ticket number ${safeHallTicketNo}. Please try again later.`;
            };
            certificateImage.src = courseCertificatePath;

            if (!isAdditionalPath) return;

            const additionalImage = new Image();
            const singularCertificatePath = additionalPath.replace(
                /(^|\/)certificates\//,
                '$1certificate/'
            );
            const additionalPaths = singularCertificatePath === additionalPath
                ? [additionalPath]
                : [singularCertificatePath, additionalPath];
            let additionalPathIndex = 0;
            additionalImage.onload = () => {
                if (currentCertificateVersion !== certificateVersion) return;
                additionalLoaded = true;
                additionalCertificatePath = additionalPaths[additionalPathIndex];
                certificateNavigationButton.hidden = !courseLoaded;
            };
            additionalImage.onerror = () => {
                if (currentCertificateVersion !== certificateVersion) return;
                additionalPathIndex += 1;
                if (additionalPathIndex < additionalPaths.length) {
                    additionalImage.src = additionalPaths[additionalPathIndex];
                    return;
                }
                console.error(`Unable to load additional certificate for hall ticket number ${safeHallTicketNo}.`);
                message.textContent = 'The additional certificate could not be loaded.';
                message.classList.remove('is-success');
            };
            additionalImage.src = additionalPaths[additionalPathIndex];
        }

        certificateNavigationButton.addEventListener('click', () => {
            if (!selectedStudent || !additionalCertificatePath) return;

            showingAdditionalCertificate = !showingAdditionalCertificate;
            setCertificateNavigationLabel();
            certificateImage.alt = showingAdditionalCertificate
                ? `Additional certificate for ${selectedStudent.candidateName}`
                : `Certificate for ${selectedStudent.candidateName}`;
            certificateImage.src = showingAdditionalCertificate
                ? additionalCertificatePath
                : courseCertificatePath;
        });

        certificateForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const currentLookupId = ++lookupId;
            const centerCode = certificateForm.elements.centerCode.value.trim().toUpperCase();
            const hallTicketNo = certificateForm.elements.hallTicketNo.value.trim().toUpperCase();

            message.textContent = '';
            message.classList.remove('is-success');
            result.hidden = true;
            certificateImage.removeAttribute('src');
            certificateNavigationButton.hidden = true;
            selectedStudent = null;
            additionalCertificatePath = '';
            certificateVersion += 1;
            whatsappLink.href = 'https://wa.me/919446447841';
            submitButton.disabled = true;

            try {
                const response = await fetch('assets/studentsData/hallTickets.json');
                if (!response.ok) {
                    throw new Error(`Student data request failed (${response.status}).`);
                }

                const studentData = await response.json();
                if (currentLookupId !== lookupId) return;
                const student = studentData.students.find(record =>
                    record.centerCode.toUpperCase() === centerCode &&
                    record.regNo.toUpperCase() === hallTicketNo
                );

                if (!student) {
                    message.textContent = 'No certificate record was found for that Center Code and Hall Ticket Number.';
                    return;
                }

                studentName.textContent = student.candidateName;
                showStudentCertificate(student);
            } catch (error) {
                console.error('Unable to load certificate:', error);
                message.textContent = 'Unable to load the certificate right now. Please try again later.';
            } finally {
                if (currentLookupId === lookupId) {
                    submitButton.disabled = false;
                }
            }
        });
    }

    /* ============ RESULT LOOKUP ============ */
    const resultForm = document.getElementById('resultForm');
    if (resultForm) {
        const submitButton = document.getElementById('resultSubmitButton');
        const message = document.getElementById('resultMessage');
        const details = document.getElementById('resultDetails');
        const studentName = document.getElementById('resultStudentName');
        const grade = document.getElementById('resultGrade');
        const resultDocument = document.getElementById('resultDocument');
        const certificateButton = document.getElementById('resultCertificateButton');
        const certificateButtonIcon = certificateButton.querySelector('i');
        const certificateButtonLabel = certificateButton.querySelector('span');
        let lookupId = 0;
        let resultPdfPath = '';
        let certificatePdfPath = '';
        let showingCertificate = false;

        function getStudentPdfPath(path) {
            const url = new URL(path, document.baseURI);
            if (url.origin !== window.location.origin || !/\.pdf$/i.test(url.pathname)) {
                throw new Error('Student PDF path is invalid.');
            }
            return url.href;
        }

        async function findAvailableStudentPdf(paths) {
            for (const path of paths) {
                if (typeof path !== 'string' || !path.trim()) continue;

                try {
                    const url = getStudentPdfPath(path.trim());
                    const response = await fetch(url, { method: 'HEAD' });
                    if (response.ok) return url;
                } catch (error) {
                    console.warn(`Unable to check student PDF path "${path}".`, error);
                }
            }

            throw new Error('No student PDF document was found at the configured paths.');
        }

        function setCertificateButtonState() {
            certificateButtonLabel.textContent = showingCertificate ? 'Previous' : 'Show Certificate';
            certificateButton.setAttribute(
                'aria-label',
                showingCertificate ? 'Previous: return to marklist' : 'Show Certificate'
            );
            certificateButtonIcon.className = showingCertificate
                ? 'bi bi-arrow-left'
                : 'bi bi-award';
        }

        certificateButton.addEventListener('click', () => {
            if (!resultPdfPath || !certificatePdfPath) return;

            showingCertificate = !showingCertificate;
            resultDocument.src = showingCertificate ? certificatePdfPath : resultPdfPath;
            resultDocument.title = showingCertificate
                ? 'Student certificate PDF'
                : 'Student marklist PDF';
            setCertificateButtonState();
        });

        resultForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const currentLookupId = ++lookupId;
            const centerCode = resultForm.elements.centerCode.value.trim().toUpperCase();
            const hallTicketNo = resultForm.elements.hallTicketNo.value.trim().toUpperCase();

            message.textContent = '';
            message.classList.remove('is-success');
            details.hidden = true;
            resultDocument.removeAttribute('src');
            certificateButton.hidden = true;
            submitButton.disabled = true;
            resultPdfPath = '';
            certificatePdfPath = '';
            showingCertificate = false;
            setCertificateButtonState();

            try {
                const response = await fetch('assets/studentsData/hallTickets.json');
                if (!response.ok) {
                    throw new Error(`Student data request failed (${response.status}).`);
                }

                const studentData = await response.json();
                if (currentLookupId !== lookupId) return;

                const student = studentData.students.find(record =>
                    record.centerCode.toUpperCase() === centerCode &&
                    record.regNo.toUpperCase() === hallTicketNo
                );

                if (!student) {
                    message.textContent = 'No result record was found for that Center Code and Hall Ticket Number.';
                    return;
                }

                const safeRegNo = String(student.regNo).replace(/[^A-Za-z0-9_-]/g, '');
                const studentResultPdfPath = await findAvailableStudentPdf([
                    student.result,
                    `assets/results/${safeRegNo}.pdf`
                ]);
                const studentCertificatePdfPath = await findAvailableStudentPdf([
                    student.kcsmCertificate,
                    `assets/certificate/${safeRegNo}.pdf`,
                    `assets/results/certificate/${safeRegNo}.pdf`
                ]);
                if (currentLookupId !== lookupId) return;

                resultPdfPath = studentResultPdfPath;
                certificatePdfPath = studentCertificatePdfPath;
                studentName.textContent = student.candidateName || 'Student';
                grade.textContent = typeof student.grade === 'string' && student.grade.trim()
                    ? student.grade.trim()
                    : 'Not available';
                resultDocument.src = resultPdfPath;
                resultDocument.title = 'Student marklist PDF';
                details.hidden = false;
                certificateButton.hidden = false;
                message.textContent = 'Your examination result is shown below.';
                message.classList.add('is-success');
            } catch (error) {
                console.error('Unable to load student result:', error);
                message.textContent = 'Unable to load the result right now. Please try again later.';
            } finally {
                if (currentLookupId === lookupId) {
                    submitButton.disabled = false;
                }
            }
        });
    }

    /* ============ TYPING EFFECT ============ */
    const typedWords = ['Tomorrow.', 'Careers.', 'Success.', 'Futures.', 'Dreams.'];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typedEl = document.getElementById('typed');

    function typeEffect() {
        const current = typedWords[wordIndex];
        if (isDeleting) {
            typedEl.textContent = current.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typedEl.textContent = current.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 60 : 120;

        if (!isDeleting && charIndex === current.length) {
            speed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % typedWords.length;
            speed = 400;
        }

        setTimeout(typeEffect, speed);
    }

    /* ============ ANIMATED COUNTERS ============ */
    function animateCounters() {
        const counters = document.querySelectorAll('.counter');
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;

            const updateCounter = () => {
                current += step;
                if (current < target) {
                    counter.textContent = Math.ceil(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target;
                }
            };
            updateCounter();
        });
    }

    /* ============ PARTICLES ============ */
    function createParticles() {
        const container = document.getElementById('particles');
        if (!container) return;
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
            particle.style.animationDelay = Math.random() * 15 + 's';
            particle.style.width = (Math.random() * 4 + 2) + 'px';
            particle.style.height = particle.style.width;
            container.appendChild(particle);
        }
    }

    /* ============ COURSES DATA ============ */
    const coursesData = {
        computer: [
            { title: 'HTML5', icon: 'fa-brands fa-html5', duration: '2 Weeks', projects: 3, level: 'Beginner', fee: '₹2,999' },
            { title: 'CSS3', icon: 'fa-brands fa-css3-alt', duration: '3 Weeks', projects: 4, level: 'Beginner', fee: '₹3,499' },
            { title: 'JavaScript', icon: 'fa-brands fa-js', duration: '6 Weeks', projects: 6, level: 'Intermediate', fee: '₹6,999' },
            { title: 'Bootstrap 5', icon: 'fa-brands fa-bootstrap', duration: '2 Weeks', projects: 3, level: 'Intermediate', fee: '₹3,499' },
            { title: 'MS Office Mastery', icon: 'fa-brands fa-microsoft', duration: '4 Weeks', projects: 4, level: 'Beginner', fee: '₹4,999' },
            { title: 'Excel Mastery', icon: 'fa-solid fa-file-excel', duration: '3 Weeks', projects: 3, level: 'Intermediate', fee: '₹3,999' },
            { title: 'MySQL', icon: 'fa-solid fa-database', duration: '4 Weeks', projects: 4, level: 'Intermediate', fee: '₹5,499' },
            { title: 'MongoDB', icon: 'fa-solid fa-leaf', duration: '3 Weeks', projects: 3, level: 'Intermediate', fee: '₹4,999' },
            { title: 'Java', icon: 'fa-brands fa-java', duration: '8 Weeks', projects: 6, level: 'Intermediate', fee: '₹9,999' },
            { title: 'Spring Boot', icon: 'fa-solid fa-seedling', duration: '6 Weeks', projects: 4, level: 'Advanced', fee: '₹8,999' },
            { title: 'Python', icon: 'fa-brands fa-python', duration: '8 Weeks', projects: 6, level: 'Beginner', fee: '₹8,999' },
            { title: 'Data Analytics', icon: 'fa-solid fa-chart-line', duration: '10 Weeks', projects: 5, level: 'Intermediate', fee: '₹12,999' },
            { title: 'React.js', icon: 'fa-brands fa-react', duration: '8 Weeks', projects: 5, level: 'Advanced', fee: '₹11,999' },
            { title: 'Node.js', icon: 'fa-brands fa-node-js', duration: '6 Weeks', projects: 4, level: 'Advanced', fee: '₹9,999' },
            { title: 'Express.js', icon: 'fa-solid fa-server', duration: '3 Weeks', projects: 3, level: 'Advanced', fee: '₹5,999' },
            { title: 'NestJS', icon: 'fa-solid fa-cat', duration: '4 Weeks', projects: 3, level: 'Advanced', fee: '₹7,999' },
            { title: 'Next.js', icon: 'fa-solid fa-n', duration: '4 Weeks', projects: 3, level: 'Advanced', fee: '₹7,999' },
            { title: 'Git & GitHub', icon: 'fa-brands fa-github', duration: '1 Week', projects: 2, level: 'Beginner', fee: '₹1,999' },
            { title: 'Version Control', icon: 'fa-solid fa-code-branch', duration: '1 Week', projects: 2, level: 'Beginner', fee: '₹1,999' },
            { title: '10 Live Projects', icon: 'fa-solid fa-laptop-code', duration: '12 Weeks', projects: 10, level: 'Advanced', fee: '₹14,999' },
            { title: 'AI Tools', icon: 'fa-solid fa-robot', duration: '2 Weeks', projects: 3, level: 'All Levels', fee: '₹3,999' },
            { title: 'Prompt Engineering', icon: 'fa-solid fa-wand-magic-sparkles', duration: '2 Weeks', projects: 3, level: 'All Levels', fee: '₹3,499' },
            { title: 'ChatGPT Mastery', icon: 'fa-solid fa-comments', duration: '1 Week', projects: 2, level: 'Beginner', fee: '₹2,499' },
            { title: 'GitHub Copilot', icon: 'fa-brands fa-github', duration: '1 Week', projects: 2, level: 'Intermediate', fee: '₹2,999' },
            { title: 'VS Code AI', icon: 'fa-solid fa-code', duration: '1 Week', projects: 2, level: 'Beginner', fee: '₹1,999' }
        ],
        accounting: [
            { title: 'Manual Accounting', icon: 'fa-solid fa-book', duration: '4 Weeks', projects: 3, level: 'Beginner', fee: '₹4,999' },
            { title: 'MS Office', icon: 'fa-brands fa-microsoft', duration: '4 Weeks', projects: 4, level: 'Beginner', fee: '₹4,999' },
            { title: 'Tally Prime', icon: 'fa-solid fa-calculator', duration: '6 Weeks', projects: 5, level: 'Intermediate', fee: '₹7,999' },
            { title: 'GST', icon: 'fa-solid fa-file-invoice', duration: '3 Weeks', projects: 3, level: 'Intermediate', fee: '₹5,499' },
            { title: 'Zoho Books', icon: 'fa-solid fa-book-open', duration: '4 Weeks', projects: 4, level: 'Intermediate', fee: '₹6,499' },
            { title: 'Gulf VAT', icon: 'fa-solid fa-landmark', duration: '3 Weeks', projects: 3, level: 'Intermediate', fee: '₹5,999' },
            { title: 'DIFA', icon: 'fa-solid fa-certificate', duration: '6 Months', projects: 8, level: 'Advanced', fee: '₹24,999' },
            { title: 'CFA', icon: 'fa-solid fa-award', duration: '1 Year', projects: 12, level: 'Professional', fee: '₹39,999' }
        ],
        technical: [
            { title: 'Laptop Repairing', icon: 'fa-solid fa-laptop', duration: '3 Months', projects: 6, level: 'Beginner', fee: '₹14,999' },
            { title: 'Desktop Repairing', icon: 'fa-solid fa-computer', duration: '2 Months', projects: 5, level: 'Beginner', fee: '₹11,999' },
            { title: 'Printer Repairing', icon: 'fa-solid fa-print', duration: '1 Month', projects: 3, level: 'Beginner', fee: '₹6,999' },
            { title: 'Networking', icon: 'fa-solid fa-network-wired', duration: '3 Months', projects: 5, level: 'Intermediate', fee: '₹16,999' },
            { title: 'Automation', icon: 'fa-solid fa-gears', duration: '2 Months', projects: 4, level: 'Intermediate', fee: '₹12,999' },
            { title: 'CCTV Installation', icon: 'fa-solid fa-video', duration: '1 Month', projects: 3, level: 'Beginner', fee: '₹7,999' },
            { title: 'Hardware Troubleshooting', icon: 'fa-solid fa-screwdriver-wrench', duration: '2 Months', projects: 5, level: 'Intermediate', fee: '₹10,999' }
        ]
    };

    function renderCourses(category) {
        const grid = document.getElementById(category + '-courses');
        if (!grid) return;
        grid.innerHTML = coursesData[category].map(course => `
            <div class="course-card">
                <div class="course-image">
                    <i class="${course.icon}"></i>
                    <span class="course-level">${course.level}</span>
                </div>
                <div class="course-body">
                    <h5 class="course-title">${course.title}</h5>
                    <div class="course-meta">
                        <div class="course-meta-item">
                            <i class="bi bi-clock"></i>
                            <span>${course.duration}</span>
                        </div>
                        <div class="course-meta-item">
                            <i class="bi bi-kanban"></i>
                            <span>${course.projects} Projects</span>
                        </div>
                    </div>
                    <div class="course-footer">
                        <div class="course-fee">
                            ${course.fee}
                            <small>Complete Course</small>
                        </div>
                        <a href="#contact" class="btn-enroll">Enroll Now</a>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Initial render
    renderCourses('computer');
    renderCourses('accounting');
    renderCourses('technical');

    // Course tabs
    document.querySelectorAll('.course-tabs .nav-link').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.course-tabs .nav-link').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            const category = this.getAttribute('data-course');
            document.querySelectorAll('.course-grid').forEach(g => g.classList.add('d-none'));
            document.getElementById(category + '-courses').classList.remove('d-none');
        });
    });

    /* ============ INIT ANIMATIONS ============ */
    function initAnimations() {
        // AOS
        if (typeof AOS !== 'undefined') {
            AOS.init({
                duration: 800,
                easing: 'ease-out-cubic',
                once: true,
                offset: 80
            });
        }

        // Typing effect
        typeEffect();

        // Counter animation with IntersectionObserver
        const counterSection = document.querySelector('.hero-stats');
        if (counterSection) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animateCounters();
                        observer.disconnect();
                    }
                });
            }, { threshold: 0.3 });
            observer.observe(counterSection);
        }

        // Particles
        createParticles();

        // GSAP Hero Animation
        if (typeof gsap !== 'undefined') {
            gsap.from('.hero-badge', { opacity: 0, y: 30, duration: 1, delay: 0.2 });
            gsap.from('.hero-title .title-line', {
                opacity: 0, y: 50, duration: 1, stagger: 0.2, delay: 0.4,
                ease: 'power3.out'
            });
            gsap.from('.hero-subtitle', { opacity: 0, y: 30, duration: 1, delay: 1 });
            gsap.from('.stat-item', {
                opacity: 0, y: 30, duration: 0.8, stagger: 0.1, delay: 1.5
            });
        }

        // Swiper - Projects
        if (typeof Swiper !== 'undefined') {
            new Swiper('.projectsSwiper', {
                slidesPerView: 1,
                spaceBetween: 24,
                loop: true,
                autoplay: { delay: 3000, disableOnInteraction: false },
                pagination: { el: '.projectsSwiper .swiper-pagination', clickable: true },
                breakpoints: {
                    576: { slidesPerView: 2 },
                    992: { slidesPerView: 3 },
                    1200: { slidesPerView: 4 }
                }
            });

            // Swiper - Testimonials
            new Swiper('.testimonialsSwiper', {
                slidesPerView: 1,
                spaceBetween: 24,
                loop: true,
                autoplay: { delay: 4000, disableOnInteraction: false },
                pagination: { el: '.testimonialsSwiper .swiper-pagination', clickable: true },
                breakpoints: {
                    768: { slidesPerView: 2 },
                    1200: { slidesPerView: 3 }
                }
            });

            // Swiper - Partners
            new Swiper('.partnersSwiper', {
                slidesPerView: 2,
                spaceBetween: 20,
                loop: true,
                autoplay: { delay: 2000, disableOnInteraction: false },
                breakpoints: {
                    576: { slidesPerView: 3 },
                    768: { slidesPerView: 4 },
                    992: { slidesPerView: 5 },
                    1200: { slidesPerView: 6 }
                }
            });
        }

        // GSAP ScrollTrigger animations
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);

            // Feature cards stagger
            gsap.utils.toArray('.feature-card').forEach((card, i) => {
                gsap.from(card, {
                    scrollTrigger: { trigger: card, start: 'top 85%' },
                    opacity: 0, y: 50, duration: 0.8, delay: i * 0.1
                });
            });

            // Parallax blobs
            gsap.to('.blob-1', {
                scrollTrigger: { trigger: '.hero-section', start: 'top top', end: 'bottom top', scrub: 1 },
                y: -100
            });
            gsap.to('.blob-2', {
                scrollTrigger: { trigger: '.hero-section', start: 'top top', end: 'bottom top', scrub: 1 },
                y: 100
            });
        }
    }

    /* ============ CONTACT FORM ============ */
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // Form validation
            const name = document.getElementById('name').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const email = document.getElementById('email').value.trim();
            const course = document.getElementById('course').value.trim();
            const message = document.getElementById('message').value.trim();

            // Validate required fields
            if (!name) {
                alert('Please enter your name');
                return;
            }
            if (!phone) {
                alert('Please enter your phone number');
                return;
            }
            // Validate phone number (10 digits)
            if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
                alert('Please enter a valid 10-digit phone number');
                return;
            }
            if (!email) {
                alert('Please enter your email address');
                return;
            }
            // Validate email format
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                alert('Please enter a valid email address');
                return;
            }
            if (!course) {
                alert('Please select a course');
                return;
            }

            // Send to WhatsApp
            const whatsappMessage = `Hello Auteves Academy,%0A%0AI am interested in your courses.%0A%0AName: ${encodeURIComponent(name)}%0APhone: ${phone}%0AEmail: ${encodeURIComponent(email)}%0ACourse: ${encodeURIComponent(course)}%0AMessage: ${encodeURIComponent(message || 'No additional message')}%0A%0AThank you!`;
            const whatsappUrl = `https://wa.me/919446447841?text=${whatsappMessage}`;

            const btn = this.querySelector('button[type="submit"]');
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>Opening WhatsApp...';
            btn.style.background = 'linear-gradient(135deg, #4ade80, #22c55e)';
            btn.disabled = true;

            setTimeout(() => {
                window.open(whatsappUrl, '_blank');
                btn.innerHTML = originalHTML;
                btn.style.background = '';
                btn.disabled = false;
                this.reset();
            }, 1000);
        });
    }

    /* ============ NEWSLETTER ============ */
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const btn = this.querySelector('button');
            const original = btn.innerHTML;
            btn.innerHTML = '<i class="bi bi-check-lg"></i>';
            setTimeout(() => {
                btn.innerHTML = original;
                this.reset();
            }, 2000);
        });
    }

    /* ============ MOUSE PARALLAX ============ */
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;
        document.querySelectorAll('.floating-icon').forEach((icon, i) => {
            const speed = (i + 1) * 0.5;
            icon.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
        });
    });

    /* ============ ACTIVE NAV LINK ON SCROLL ============ */
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop - 100;
            if (window.scrollY >= top) {
                current = section.getAttribute('id');
            }
        });
        document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });

})();