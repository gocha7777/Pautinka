const calculateProfileCompletion = (profile) => {
    if (!profile) return 0;

    const isNonEmpty = (v) =>
        typeof v === 'string' ? v.trim().length > 0 : !!v;

    console.log('DEBUG');
    console.log('firstName', profile.firstName, isNonEmpty(profile.firstName));
    console.log('lastName', profile.lastName, isNonEmpty(profile.lastName));
    console.log('university', profile.university, isNonEmpty(profile.university));
    console.log('course', profile.course, isNonEmpty(profile.course));
    console.log('direction', profile.major, isNonEmpty(profile.major));
    console.log('status (short or long)', profile.statusShort, profile.statusLong,
        isNonEmpty(profile.statusShort) || (Array.isArray(profile.statusLong) && profile.statusLong.length > 0));
    console.log('description', profile.description, isNonEmpty(profile.description));
    console.log('tags', profile.tags, Array.isArray(profile.tags) && profile.tags.length > 0);
    console.log('links', profile.links, Array.isArray(profile.links) && profile.links.length > 0);

    const requiredFields = [
        isNonEmpty(profile.firstName),
        isNonEmpty(profile.lastName),
        isNonEmpty(profile.university),
        isNonEmpty(profile.course),
        isNonEmpty(profile.major),
        // ✔ объединённая проверка short + long
        isNonEmpty(profile.statusShort) || (Array.isArray(profile.statusLong) && profile.statusLong.length > 0),
        isNonEmpty(profile.description),
        Array.isArray(profile.tags) && profile.tags.length > 0,
        Array.isArray(profile.links) && profile.links.length > 0,
    ];

    const filled = requiredFields.filter(Boolean).length;
    const totalRequired = requiredFields.length;

    return Math.round((filled / totalRequired) * 100);
};

export default calculateProfileCompletion;
