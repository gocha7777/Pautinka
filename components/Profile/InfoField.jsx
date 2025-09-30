import React, { useState, useEffect } from 'react';

const fieldMap = {
    'Имя': 'firstName',
    'Фамилия': 'lastName',
    'Отчество': 'middleName',
    'Телефон': 'phone',
    'Почта': 'email',
    'ВУЗ': 'university',
    'Курс': 'course',
    'Направление': 'major',
};

const validators = {
    'Имя': val => /^[А-Яа-яA-Za-zёЁ\s-]+$/.test(val) && val.length <= 20,  // Только буквы, пробелы и дефис, до 20 символов
    'Фамилия': val => /^[А-Яа-яA-Za-zёЁ\s-]+$/.test(val) && val.length <= 20,  // То же
    'Отчество': val => /^[А-Яа-яA-Za-zёЁ\s-]*$/.test(val) && val.length <= 20,  // То же
    'Телефон': val => /^[\d\s()+-]*$/.test(val) && val.length <= 15,  // Только цифры и форматирование для телефона
    'Почта': val => /^[^\s@]+@[^\s@]*$/.test(val),  // Убираем ограничение на длину
    'ВУЗ': val => val.length <= 100,
    'Курс': val => /^\d{0,2}$/.test(val),
    'Направление': val => val.length <= 100,
};

const InfoField = ({ fields, className, isEditing, profile = {}, data = [], onChange }) => {
    const [editedValues, setEditedValues] = useState({});
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const initialValues = {};

        fields.forEach((field, index) => {
            const key = fieldMap[field];
            let value = '';
            if (profile && key in profile) value = profile[key];
            else if (data[index]) value = data[index];
            initialValues[field] = value || '';
        });

        const isSame = Object.entries(initialValues).every(
            ([key, val]) => editedValues[key] === val
        );

        if (!isSame) {
            setEditedValues(initialValues);
        }
    }, [fields, profile, data]);

    const handleChange = (field, value) => {
        const key = fieldMap[field];
        let validValue = value;

        // Проверяем, соответствует ли введенное значение регулярному выражению для каждого поля
        if (field === 'Имя' || field === 'Фамилия' || field === 'Отчество') {
            // Оставляем только буквы, пробелы и дефисы
            validValue = value.replace(/[^А-Яа-яA-Za-zёЁ\s-]/g, '');
        } else if (field === 'Телефон') {
            // Оставляем только цифры, пробелы, скобки и дефисы
            validValue = value.replace(/[^0-9\s()+-]/g, '');
        }

        setEditedValues(prev => ({ ...prev, [field]: validValue }));

        // Валидация на длину и формат
        if (validators[field] && !validators[field](validValue)) {
            setErrors(prev => ({
                ...prev,
                [field]: 'Неверный формат или слишком длинное значение',
            }));
        } else {
            setErrors(prev => {
                const newErr = { ...prev };
                delete newErr[field];
                return newErr;
            });
        }

        if (onChange) {
            onChange(key, validValue);
        }
    };

    return (
        <div className={className}>
            {fields.map((field, index) => (
                <div key={index} className="info-box">
                    <label>{field}</label>
                    {isEditing ? (
                        <>
                            <input
                                type="text"
                                value={editedValues[field] || ''}
                                onChange={(e) => handleChange(field, e.target.value)}
                                className={errors[field] ? 'input-error' : ''}
                                maxLength={field === 'Телефон' ? 15 : undefined}  // Убираем maxLength для Почты
                            />
                            {errors[field] && (
                                <span className="error-message">{errors[field]}</span>
                            )}
                        </>
                    ) : (
                        <span>{editedValues[field] || ''}</span>
                    )}
                </div>
            ))}
        </div>
    );
};

export default InfoField;
