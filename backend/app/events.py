from enum import Enum


# This file exists for routes to never type event names by hand, they use EventName.SOMETHING instead.
# The pattern is area.what_happened 


class EventName(str, Enum):

    AUTH_SIGNUP = "auth.signup"
    AUTH_LOGIN = "auth.login"
    AUTH_LOGOUT = "auth.logout"
    AUTH_ADMIN_ACCESS_DENIED = "auth.admin_access_denied"
    AUTH_SOLUTION_ACCESS_DENIED = "auth.solution_access_denied"

    USER_PROFILE_UPDATED = "user.profile_updated"
    USER_ROLE_CHANGED = "user.role_changed"
    USER_DELETED = "user.deleted"

    SOLUTION_CREATED = "solution.created"
    SOLUTION_DELETED = "solution.deleted"
    SOLUTION_UPDATED = "solution.updated"
    SOLUTION_LAUNCHED = "solution.launched"

    ACCESS_GRANTED = "access.granted"
    ACCESS_REVOKED = "access.revoked"
