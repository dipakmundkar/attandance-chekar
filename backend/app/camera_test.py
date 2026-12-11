
import cv2

# Open laptop webcam
camera = cv2.VideoCapture(0)

if not camera.isOpened():
    print("Error: Camera not detected!")
else:
    print("Camera connected successfully!")
    print("Press Q to close camera.")

    while True:
        success, frame = camera.read()

        if not success:
            print("Failed to capture video.")
            break

        cv2.imshow("Attendance Checker - Webcam Test", frame)

        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

camera.release()
cv2.destroyAllWindows()