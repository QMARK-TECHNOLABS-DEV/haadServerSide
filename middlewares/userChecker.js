const userChecker = (req, res, next) => {
    if (['super', 'admin', 'manager', 'employee']?.includes(req?.user?.role)) {
        next()
    } else {
        return res.status(401).json({ msg: "Unauthorized" })
    }
}

module.exports = { userChecker };