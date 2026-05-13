export const isValidDateFormat = (date) => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

if (!dateRegex.test(date)) {
    return false;
}

    const parsedDate = new Date(`${date}T00:00:00`);

    return !Number.isNaN(parsedDate.getTime());
};

export const isPastDate = (date) => {
    const today = new Date();
    const appointmentDate = new Date(`${date}T00:00:00`);

    today.setHours(0, 0, 0, 0);

    return appointmentDate < today;
};

export const isValidTimeFormat = (time) => {
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

    return timeRegex.test(time);
};

export const isWithinBusinessHours = (time) => {
    const [hours, minutes] = time.split(":").map(Number);

    const totalMinutes = hours * 60 + minutes;

    const openingTime = 9 * 60;
    const closingTime = 18 * 60;

    return totalMinutes >= openingTime && totalMinutes < closingTime;
};

export const isValidTimeInterval = (time) => {
    const [, minutes] = time.split(":").map(Number);

    return minutes === 0 || minutes === 30;
};

export const validateAppointmentDateTime = (date, time) => {
if (!isValidDateFormat(date)) {
    return {
        isValid: false,
        message: "La fecha debe tener el formato YYYY-MM-DD",
    };
}

if (isPastDate(date)) {
    return {
        isValid: false,
        message: "No se pueden reservar turnos en fechas pasadas",
    };
}

if (!isValidTimeFormat(time)) {
    return {
        isValid: false,
        message: "La hora debe tener el formato HH:MM",
    };
}

if (!isWithinBusinessHours(time)) {
    return {
        isValid: false,
        message: "El horario debe estar entre las 09:00 y las 18:00",
    };
}

if (!isValidTimeInterval(time)) {
    return {
        isValid: false,
        message: "Los turnos solo pueden reservarse cada 30 minutos",
    };
}

return {
    isValid: true,
    message: "Fecha y horario válidos",
};
};