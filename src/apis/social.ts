import { request } from "@/utils/modules/request";

export function followUserApi(userId: number) {
    return request({
        method: "post",
        url: `/social/follows/${userId}`,
    })
}

export function unfollowUserApi(userId: number) {
    return request({
        method: "delete",
        url: `/social/follows/${userId}`,
    })
}

export function getFriendsApi(userId: number, page: number, size: number) {
    return request({
        method: "get",
        url: `/social/users/${userId}/friends`,
        params: {
            page,
            size,
        },
    })
}

export function getFollowingsApi(userId: number, page: number, size: number) {
    return request({
        method: "get",
        url: `/social/users/${userId}/followings`,
        params: {
            page,
            size,
        },
    })
}

export function getFollowersApi(userId: number, page: number, size: number) {
    return request({
        method: "get",
        url: `/social/users/${userId}/followers`,
        params: {
            page,
            size,
        },
    })
}

export function getRelationshipStatusApi(userId: number) {
    return request({
        method: "get",
        url: `/social/relations/${userId}`,
    })
}

export function getRelationsCountApi(userId: number) {
    return request({
        method: "get",
        url: `/social/users/${userId}/relation-counts`,
    })
}
