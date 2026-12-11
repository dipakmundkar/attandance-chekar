
import cv2
import os
import time

# Face images save location
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FACE_DATA_DIR = os.path.join(BASE_DIR, "face_data")

# Load face detector
face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)


def register_face():

    employee_id = input("Enter Employee ID: ").strip()

    if not employee_id or not employee_id.isalnum():
        print("Invalid Employee ID!")
        return

    employee_folder = os.path.join(FACE_DATA_DIR, employee_id)

    if os.path.exists(employee_folder) and os.listdir(employee_folder):
        print("Face data already exists for this employee.")
        return

    os.makedirs(employee_folder, exist_ok=True)

    camera = cv2.VideoCapture(0)

    if not camera.isOpened():
        print("Camera not detected!")
        return

    count = 0
    total_images = 30
    last_capture = 0

    print("Look at the camera.")
    print("Press Q to cancel registration.")

    try:
        while count < total_images:

            success, frame = camera.read()

            if not success:
                print("Camera capture failed!")
                break

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

            faces = face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(100, 100)
            )

            for (x, y, w, h) in faces:

                cv2.rectangle(
                    frame,
                    (x, y),
                    (x + w, y + h),
                    (0, 255, 0),
                    2
                )

                current_time = time.time()

                if current_time - last_capture >= 0.2:

                    face = gray[y:y+h, x:x+w]
                    face = cv2.resize(face, (200, 200))

                    image_path = os.path.join(
                        employee_folder,
                        f"face_{count + 1}.jpg"
                    )

                    cv2.imwrite(image_path, face)

                    count += 1
                    last_capture = current_time

                    print(f"Captured: {count}/{total_images}")

                break

            cv2.putText(
                frame,
                f"Images: {count}/{total_images}",
                (20, 40),
                cv2.FONT_HERSHEY_SIMPLEX,
                1,
                (0, 255, 0),
                2
            )

            cv2.imshow("Employee Face Registration", frame)

            if cv2.waitKey(1) & 0xFF == ord("q"):
                print("Registration cancelled.")
                break

    finally:
        camera.release()
        cv2.destroyAllWindows()

    if count == total_images:
        print("Face registration completed successfully!")
        print(f"Employee ID: {employee_id}")
    else:
        print(f"Registration incomplete. Captured {count} images.")


if __name__ == "__main__":
    register_face()
