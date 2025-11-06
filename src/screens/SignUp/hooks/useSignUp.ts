import { useEffect, useRef, useState } from 'react';
import { PermissionsAndroid } from 'react-native';
import {
    Camera,
    CameraPermissionStatus,
    PhotoFile,
    useCameraDevice,
} from 'react-native-vision-camera';

export const useSignUp = () => {
    const camera = useRef<Camera>(null);
    const [permission, setPermission] = useState<boolean | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
    const device = useCameraDevice('front');
    const openCamera = () => {
        setCapturedPhoto(null);
        setIsCameraOpen(true);
    };

    const closeCamera = () => {
        setIsCameraOpen(false);
    };

    const capturePic = async () => {
        try {
            if (!camera.current) {
                console.error('Camera refrences not available');
                return;
            }
            const photo: PhotoFile = await camera.current.takePhoto({
                flash: 'off',

            });
            console.log(photo);

            if (photo?.path) {
                setCapturedPhoto(`file://${photo.path}`);
                setIsCameraOpen(false);
            } else {
                console.error('Photo captured is undefined or empty.');
            }
        } catch (error) {

        }
    };

    const checkCameraPermission = async () => {
        try {
            const status: CameraPermissionStatus =
                await Camera.getCameraPermissionStatus();
            console.log('Camera permission status:', status);

            if (status === 'granted') {
                setPermission(true);
            } else if (status === 'not-determined') {
                const permission: CameraPermissionStatus =
                    await Camera.requestCameraPermission();
                setPermission(permission === 'granted');
            } else {
                setPermission(false);
            }
        } catch (error) {
            console.error('Some error happened', error);
            setPermission(false);
        }
    };


    //this is to give camera permission
    const requestCameraPermission = async () => {

        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.CAMERA,
                {
                    title: 'FaceAuth App Camera Permission',
                    message:
                        'Face Auth App needs access to your camera ' +
                        'so you can take awesome pictures.',
                    buttonNeutral: 'Ask Me Later',
                    buttonNegative: 'Cancel',
                    buttonPositive: 'OK',
                },
            );
            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                setPermission(true);
                console.log('You can use the camera');
            } else {
                setPermission(false);
                console.log('Camera permission denied');
            }
        } catch (err) {
            console.warn(err);
        }
    }

    useEffect(() => {
        //This Api is to check if we have camera permission
        checkCameraPermission();
    }, []);

    return {
        openCamera,
        closeCamera,
        capturePic,
        camera,
        permission,
        requestCameraPermission,
        device,
        isCameraOpen,
        capturedPhoto
    };
};
