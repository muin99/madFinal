// components/student-detail.tsx

import { useEffect, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useStudents } from "../context/students-context";
import { Student } from "../data/students";
import { showAlert } from "../services/alert";
import { api } from "../services/api";

interface StudentDetailProps {
    student: Student;
}

export default function StudentDetail({ student: selectedStudent }: StudentDetailProps) {
    const { dispatch } = useStudents();
    const studentId = selectedStudent.id;
    const [student, setStudent] = useState<Student | null>(null);
    const [detailMessage, setDetailMessage] = useState("Loading student details...");
    const [isEditing, setIsEditing] = useState(false);
    const [draftBio, setDraftBio] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        api.get<Student>(`/students/${studentId}`)
            .then(({ data }) => setStudent(data))
            .catch(() => setDetailMessage("Could not load student details."));
    }, [studentId]);

    const saveBio = async () => {
        setIsSaving(true);

        try {
            const { data } = await api.patch<Student>(`/students/${studentId}`, {
                bio: draftBio,
            });

            setStudent(data);
            dispatch({ type: "UPDATE_STUDENT", payload: data });
            setIsEditing(false);
        } catch {
            showAlert("Error", "Could not save the bio. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const removeStudent = async () => {
        try {
            await api.delete(`/students/${studentId}`);
            dispatch({ type: "REMOVE_STUDENT", payload: studentId });
        } catch {
            showAlert("Error", "Could not remove student. Is the server running?");
        }
    };

    // Ask for confirmation, then remove the student from the global list.
    // Alert.alert does nothing in the web browser, so on web we use the
    // browser's own confirm dialog instead.
    const handleRemove = () => {
        const message = `Remove ${student?.name ?? selectedStudent.name} from the directory?`;

        if (Platform.OS === "web") {
            if (window.confirm(message)) {
                removeStudent();
            }
            return;
        }

        Alert.alert("Remove Student", message, [
            { text: "Cancel", style: "cancel" },
            { text: "Remove", style: "destructive", onPress: removeStudent },
        ]);
    };
    if (!student) {
        return (
            <View style={styles.card}>
                <Text>{detailMessage}</Text>
            </View>
        );
    }

    return (
        <View style={styles.card}>
            <Text style={styles.name}>{student.name}</Text>
            <Text style={styles.department}>{student.department}</Text>
            <Text style={styles.idBadge}>ID: {student.studentId}</Text>

            <View style={styles.divider} />

            <Text style={styles.sectionLabel}>About</Text>
            {isEditing ? (
                <View>
                    <TextInput
                        accessibilityLabel="Student bio"
                        style={styles.bioInput}
                        value={draftBio}
                        onChangeText={setDraftBio}
                        multiline
                        editable={!isSaving}
                    />
                    <Pressable disabled={isSaving} onPress={saveBio}>
                        <Text style={styles.editAction}>{isSaving ? "Saving..." : "Save"}</Text>
                    </Pressable>
                    <Pressable disabled={isSaving} onPress={() => setIsEditing(false)}>
                        <Text style={styles.editAction}>Cancel</Text>
                    </Pressable>
                </View>
            ) : (
                <View>
                    <Text style={styles.bio}>{student.bio}</Text>
                    <Pressable onPress={() => {
                        setDraftBio(student.bio);
                        setIsEditing(true);
                    }}>
                        <Text style={styles.editAction}>Edit Bio</Text>
                    </Pressable>
                </View>
            )}

            {/* Skills */}
            <Text style={styles.sectionLabel}>Skills</Text>
            <View style={styles.skillsRow}>
                {student.skills.map((skill, index) => (
                    <View key={index} style={styles.skillBadge}>
                        <Text style={styles.skillText}>{skill}</Text>
                    </View>
                ))}
            </View>

            {/* Week 5: remove this student from the directory */}
            <Pressable style={styles.removeButton} disabled={isSaving} onPress={handleRemove}>
                <Text style={styles.removeText}>Remove from Directory</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    bioInput: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 8,
        padding: 10,
        minHeight: 70,
        textAlignVertical: "top",
    },
    editAction: {
        color: "#0D9488",
        fontWeight: "600",
        paddingVertical: 8,
    },
    card: {
        margin: 12,
        padding: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
    },
    name: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#0D1F4E",
        marginBottom: 2,
    },
    department: {
        fontSize: 13,
        color: "#0D9488",
        marginBottom: 6,
    },
    idBadge: {
        fontSize: 11,
        color: "#0D9488",
        backgroundColor: "#E1F5EE",
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 20,
        overflow: "hidden",
        marginBottom: 14,
    },
    divider: {
        height: 1,
        backgroundColor: "#F1F5F9",
        marginBottom: 14,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: "700",
        color: "#94A3B8",
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: 6,
    },
    bio: {
        fontSize: 13,
        color: "#64748B",
        lineHeight: 20,
        marginBottom: 14,
    },
    skillsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    skillBadge: {
        backgroundColor: "#EFF6FF",
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: "#BFDBFE",
    },
    skillText: {
        fontSize: 12,
        color: "#1D4ED8",
        fontWeight: "500",
    },
    removeButton: {
        marginTop: 16,
        paddingVertical: 10,
        alignItems: "center",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#EF4444",
    },
    removeText: {
        color: "#EF4444",
        fontSize: 13,
        fontWeight: "600",
    },
});
