🏛️ NYAYA SETU
Web-Based Civic Law Awareness & Guidance Platform

Software Requirements Specification (SRS)

1. Introduction
1.1 Purpose

The purpose of this document is to define complete functional and non-functional requirements for the Nyaya Setu web platform.

This document is intended for:

Developers (frontend & backend)

UI/UX designers

Hackathon evaluators

Future maintainers

It serves as a blueprint for building the website.

1.2 Scope

Nyaya Setu is a web-based civic law awareness platform that helps citizens:

Understand civic laws in simple language

Identify their legal rights and responsibilities

Know which authority is responsible for a civic issue

Decide whether and how to take action, without fear

⚠️ Nyaya Setu does not provide legal advice.
It focuses strictly on legal awareness and civic guidance.

1.3 Definitions
Term	Meaning
Civic Law	Laws governing public services and citizen behavior
Authority	Government body responsible for enforcement
Issue	A civic problem faced by a citizen
Fear Score	Risk indicator showing sensitivity of an issue
2. Overall System Description
2.1 Product Perspective

Nyaya Setu is a standalone web application.

It integrates:

Civic law knowledge base

Issue-to-law mapping logic

Authority mapping

Guided user workflows

It does not replace lawyers, courts, or police.

2.2 User Classes
2.2.1 General Citizens

No legal background

Primary users

Need simple explanations

2.2.2 Students

Learning civic rights

Using platform for awareness

2.2.3 First-Time Complaint Filers

High fear and uncertainty

Require step-by-step guidance

2.2.4 Administrators (Optional)

Manage content

Update laws and authorities

2.3 Operating Environment

Web browsers (Chrome, Firefox, Edge)

Desktop, tablet, mobile

Internet connection required

3. System Architecture (Logical)
User
 ↓
Frontend (Web UI)
 ↓
Application Logic Layer
 ↓
Civic Law Database + Authority Mapping

4. Functional Requirements (DETAILED)
4.1 Civic Law Library
Description

A structured repository of civic laws presented in human-readable format.

Functional Requirements

Laws shall be grouped by categories:

Sanitation

Traffic

Housing & Construction

Environment

Utilities

Public Safety

Each law page shall contain:

Law title

Simple explanation

Who it applies to

Common violations

Penalties (if applicable)

Citizen rights

Responsible authority

Example

Instead of legal text:

“Violation of municipal waste disposal rules”

User sees:

“If garbage is not collected regularly, citizens can report it to the ward office.”

4.2 Civic Issue Navigator (CORE MODULE)
Description

Guides users from problem → law → authority → action.

Functional Requirements

User shall select or describe an issue

System shall identify:

Applicable civic law

Type of issue (civil / administrative)

Responsible authority

System shall display:

What the law says

What citizen can legally do

What citizen should avoid

Example

Issue: Streetlight not working

Law: Municipal maintenance rules

Authority: Municipal ward office

Action: Complaint (non-police)

4.3 Authority Mapping System
Description

Maps civic issues to correct government authorities.

Functional Requirements

Each issue shall map to:

Authority name

Jurisdiction

Role

Expected response time

Escalation authority

System shall clearly state:

When police involvement is required

When it is NOT required

4.4 Rights & Duties Awareness Module
Description

Educates users about what they are allowed and expected to do.

Functional Requirements

System shall display:

Citizen rights

Citizen responsibilities

Rights shall be written in:

Clear, assertive language

Duties shall promote lawful behavior

Example

“Police cannot refuse an FIR.”
“False complaints are punishable.”

4.5 Evidence Checklist Generator
Description

Prepares users before taking action.

Functional Requirements

System shall generate:

Mandatory evidence list

Optional supporting evidence

Evidence types:

Photos

Videos

Documents

Witness details

Example (Noise Complaint)

Audio recording

Time & date

Location details

4.6 Case Flow Timeline
Description

Visual representation of the civic process.

Functional Requirements

System shall show:

Complaint submission

Authority review

Action / inspection

Resolution / escalation

Timeline shall include:

Approximate timeframes

Possible delays

4.7 Fear Score Indicator (UNIQUE)
Description

Psychological support feature to reduce fear.

Functional Requirements

System shall assign:

🟢 Low

🟡 Medium

🔴 High

Score shall be based on:

Issue sensitivity

Authority involved

Legal consequences

4.8 Pre-Complaint Awareness Mode
Description

Prevents impulsive or uninformed actions.

Functional Requirements

System shall display:

Possible outcomes

Time commitment

Emotional readiness tips

Legal limitations

4.9 “What If I Do Nothing?” Impact Module
Description

Shows consequences of inaction.

Functional Requirements

System shall explain:

Legal risks

Civic impact

Future complications

4.10 Civic Law Myth Buster
Description

Clears misinformation.

Functional Requirements

System shall list:

Common myths

Verified legal facts

Content shall be easy to share

4.11 Civic Case Simulator (RARE FEATURE)
Description

Allows users to simulate the process.

Functional Requirements

User shall simulate:

Complaint filing

Authority response

Escalation

System shall display:

Probable timelines

Possible outcomes

4.12 Local Language & Audio Mode
Description

Improves accessibility.

Functional Requirements

System shall support:

Simple language mode

Audio explanations

Language selection shall be user-controlled

4.13 Civic Rights Emergency Card
Description

Quick-access emergency information.

Functional Requirements

System shall show:

Key rights

Helpline numbers

Do’s & Don’ts

Accessible in one click

5. Non-Functional Requirements
5.1 Usability

Clean UI

Minimal text overload

Guided navigation

5.2 Performance

Fast page loads

Lightweight content delivery

5.3 Security & Privacy

No personal data storage

Anonymous access

HTTPS required

5.4 Scalability

Modular architecture

Future API integration possible

6. Constraints

Awareness-only platform

No legal advice

No case filing on behalf of users

Informational accuracy depends on data updates

7. Future Scope

State-wise law customization

AI-based issue classification

Real authority portal integration

Community discussion space

Verified legal expert contributions

8. Conclusion

Nyaya Setu transforms civic laws from intimidating legal text into actionable public knowledge.
By focusing on clarity, responsibility, and psychological safety, the platform empowers citizens to engage with governance without fear.