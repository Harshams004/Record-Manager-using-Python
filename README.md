# Record Manager 📝

A simple and interactive desktop application built using Python and Tkinter to collect, validate, and manage user registration records.

## Features

- **User Registration Form**: Fields for First Name, Surname, Password, E-mail address, and Phone number.
- **Agreement Verification**: Integrated checkbutton for terms/agreement confirmation.
- **Local Data Persistence**: Saves submission data directly to a local `record.txt` file.
- **Interactive Feedback System**: Built-in rating scale (0-50) that saves user ratings to `rate.txt`.
- **Humorous Dialog Prompts**: Unique, multi-stage confirmation dialogs on exit to keep things lighthearted!
- **More options**: Quick access to Help, Update checks, and ReadMe files right from the application menu.

## Prerequisites

Make sure you have Python installed on your system.

- Python 3.x
- Tkinter (standard library in Python, usually pre-installed)

## How to Run

1. Clone this repository:
   ```bash
   git clone https://github.com/Harshams004/Record-Manager-using-Python.git
   cd Record-Manager-using-Python
   ```

2. Run the application:
   ```bash
   python rm.py
   ```

## Folder Structure

- `rm.py`: Main application source code.
- `record.txt`: Output file for registered records (ignored by git).
- `rate.txt`: Output file for user ratings (ignored by git).
- `.gitignore`: Configured to keep user data private.
- `README.md`: Project documentation.
