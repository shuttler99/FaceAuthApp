import { TouchableOpacity, Text, View, Image, StyleSheet } from "react-native";
import { SignUpStyles as styles } from "./SignUp.styles";
import { useSignUp } from "./hooks/useSignUp";
import { Camera, useFrameProcessor, runAsync } from "react-native-vision-camera";
import { Face, useFaceDetector, FaceDetectionOptions } from 'react-native-vision-camera-face-detector';
import { Worklets } from 'react-native-worklets-core';
import React, { useState, useRef, useEffect } from "react";
import { Canvas, Rect } from '@shopify/react-native-skia';

const SignUp = () => {
    const [faceDetected, setFaceDetected] = useState<boolean>(false);
    const [detectedFaces, setDetectedFaces] = useState<Face[]>([]);
    const { openCamera, closeCamera, capturePic, camera, permission, requestCameraPermission, device, isCameraOpen, capturedPhoto } = useSignUp();

    const faceDetectionOptions = useRef<FaceDetectionOptions>({
        performanceMode: 'fast',
        landmarkMode: 'none',
        contourMode: 'none',
    }).current;

    const { detectFaces, stopListeners } = useFaceDetector(faceDetectionOptions);

    useEffect(() => {
        return () => {
            stopListeners();
        };
    }, []);

    const handleDetectedFaces = Worklets.createRunOnJS((faces: Face[]) => {
        setFaceDetected(faces.length > 0);
        setDetectedFaces(faces);
    });

    const frameProcessor = useFrameProcessor((frame) => {
        'worklet';
        runAsync(frame, () => {
            'worklet';
            const faces = detectFaces(frame);
            handleDetectedFaces(faces);
        });
    }, [handleDetectedFaces]);


    if (permission === null) {
        return (
            <View style={styles.center}>
                <Text style={styles.permissionText}>Checking camera permission...</Text>
            </View>
        );
    }


    if (!permission) {
        return (
            <View style={styles.center}>
                <Text style={styles.permissionTitle}>Camera Access Required</Text>
                <Text style={styles.permissionText}>
                    We need camera access to take your photo for sign up
                </Text>
                <TouchableOpacity onPress={requestCameraPermission} style={styles.permissionButton}>
                    <Text style={styles.buttonText}>Grant Camera Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!device) {
        return (
            <View style={styles.center}>
                <Text style={styles.permissionText}>Loading camera...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Welcome to Face Auth</Text>
                <Text style={styles.subtitle}>Take a photo to get started</Text>
                <View style={styles.cameraContainer}>
                    <View style={styles.cameraPlaceholder}>
                        {!isCameraOpen && !capturedPhoto && <Text style={styles.cameraIcon}>📷</Text>}
                        {isCameraOpen && !capturedPhoto && (
                            <>
                                <Camera
                                    ref={camera}
                                    isActive={true}
                                    device={device}
                                    photo={true}
                                    style={styles.cameraStyle}
                                    photoQualityBalance="balanced"
                                    frameProcessor={frameProcessor}
                                />
                                <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
                                    {detectedFaces.map((face, index) => (
                                        <Rect
                                            key={index}
                                            x={face.bounds.x}
                                            y={face.bounds.y}
                                            width={face.bounds.width}
                                            height={face.bounds.height}
                                            color="transparent"
                                            style="stroke"
                                            strokeWidth={3}
                                       
                                        />
                                    ))}
                                </Canvas>
                            </>
                        )}
                        {capturedPhoto && (
                            <Image
                                source={{ uri: capturedPhoto }}
                                style={styles.cameraStyle}
                            />
                        )}
                    </View>
                </View>
                {capturedPhoto ? (
                    <TouchableOpacity onPress={openCamera} style={styles.openCamera}>
                        <Text style={styles.buttonText}>Retake Photo</Text>
                    </TouchableOpacity>
                ) : !isCameraOpen ? (
                    <TouchableOpacity onPress={openCamera} style={styles.openCamera}>
                        <Text style={styles.buttonText}>Open Camera</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity onPress={closeCamera} style={styles.closeCamera}>
                            <Text style={styles.buttonText}>Close Camera</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={capturePic} style={styles.captureButton}>
                            <Text style={styles.buttonText}>Capture Pic</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    );
};

export default SignUp;
